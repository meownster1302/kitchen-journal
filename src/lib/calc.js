// Pure calculation helpers shared by the app and scripts/verify-data.mjs
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const MEALS = ['breakfast', 'lunch', 'dinner'];
export const BUDGET = 700;
export const TARGETS = { kcal: 1450, kcalMin: 1350, kcalMax: 1500, proteinMin: 90, proteinMax: 100 };

export const round = (n, d = 0) => {
  const f = 10 ** d;
  return Math.round(n * f) / f;
};

export function indexById(list) {
  return Object.fromEntries(list.map((x) => [x.id, x]));
}

/** Macros for a single ingredient line. */
export function lineMacros(ing, qty) {
  const factor = qty / ing.per;
  return {
    kcal: ing.kcal * factor,
    protein: ing.protein * factor,
    carbs: ing.carbs * factor,
    fat: ing.fat * factor,
  };
}

export const emptyMacros = () => ({ kcal: 0, protein: 0, carbs: 0, fat: 0 });

export function addMacros(a, b) {
  return { kcal: a.kcal + b.kcal, protein: a.protein + b.protein, carbs: a.carbs + b.carbs, fat: a.fat + b.fat };
}

export function recipeMacros(recipe, ingMap, mult = 1) {
  return recipe.ingredients.reduce((acc, l) => {
    const ing = ingMap[l.id];
    if (!ing) return acc;
    return addMacros(acc, lineMacros(ing, l.qty * mult));
  }, emptyMacros());
}

/**
 * Resolve the effective plan for a week: base plan + overrides.
 * overrides shape: { Mon: { lunch: { recipeId, mult } } }
 * Returns { Mon: { breakfast: { recipeId, mult, recipe } } }
 */
export const SAUCES = [
  { id: 'mayo', step: 5, max: 60, measure: (g) => `${Math.round((g / 14) * 10) / 10} tbsp` },
  { id: 'cheese_sauce', step: 5, max: 60, measure: (g) => `${Math.round((g / 15) * 10) / 10} tbsp` },
  { id: 'chilli_oil', step: 1, max: 20, measure: (g) => `${Math.round((g / 5) * 10) / 10} tsp` },
];
export const SAUCE_IDS = SAUCES.map((x) => x.id);

/**
 * Recipe with per-serving sauce grams replaced. sauces = { mayo: 0, cheese_sauce: 20 }.
 * 0 removes the line; a sauce not in the recipe is appended.
 */
export function withSauces(recipe, sauces) {
  if (!recipe || !sauces || !Object.keys(sauces).length) return recipe;
  const ingredients = recipe.ingredients
    .map((l) => (l.id in sauces ? { ...l, qty: sauces[l.id] } : l))
    .filter((l) => l.qty > 0);
  for (const [id, qty] of Object.entries(sauces)) {
    if (qty > 0 && !recipe.ingredients.some((l) => l.id === id)) ingredients.push({ id, qty });
  }
  return { ...recipe, ingredients, sauceAdjusted: true, base: recipe };
}

/** Normalise a sauce override against the recipe defaults; returns undefined if nothing differs. */
export function diffSauces(recipe, sauces) {
  if (!recipe || !sauces) return undefined;
  const out = {};
  for (const [id, qty] of Object.entries(sauces)) {
    const def = recipe.ingredients.find((l) => l.id === id)?.qty || 0;
    if (Math.abs(qty - def) > 1e-9) out[id] = Math.max(0, qty);
  }
  return Object.keys(out).length ? out : undefined;
}

export function resolvePlan(basePlan, overrides = {}, recipeMap) {
  const out = {};
  for (const d of DAYS) {
    out[d] = {};
    for (const m of MEALS) {
      const o = overrides?.[d]?.[m] || {};
      const recipeId = o.recipeId || basePlan.days[d][m];
      const mult = o.mult ?? 1;
      const baseRecipe = recipeMap[recipeId] || recipeMap[basePlan.days[d][m]];
      out[d][m] = {
        recipeId, mult, sauces: o.sauces,
        recipe: withSauces(baseRecipe, o.sauces), baseRecipe,
        swapped: !!o.recipeId && o.recipeId !== basePlan.days[d][m],
      };
    }
  }
  return out;
}

export function dayMacros(dayPlan, ingMap) {
  return MEALS.reduce((acc, m) => {
    const s = dayPlan[m];
    if (!s?.recipe) return acc;
    return addMacros(acc, recipeMacros(s.recipe, ingMap, s.mult));
  }, emptyMacros());
}

/** Sum ingredient quantities across a set of days. */
export function aggregateIngredients(plan, days = DAYS) {
  const totals = {};
  for (const d of days) {
    for (const m of MEALS) {
      const s = plan[d][m];
      if (!s?.recipe) continue;
      for (const l of s.recipe.ingredients) {
        totals[l.id] = (totals[l.id] || 0) + l.qty * s.mult;
      }
    }
  }
  return totals;
}

/** Cheapest combination of packs that covers `need`. Small brute force — pack lists are tiny. */
export function bestPacks(need, packs) {
  if (need <= 0) return { cost: 0, combo: [], qty: 0 };
  const sorted = [...packs].sort((a, b) => b.size - a.size);
  let best = null;
  const search = (i, remaining, cost, combo) => {
    if (best && cost >= best.cost) return;
    if (remaining <= 0) {
      best = { cost, combo: [...combo] };
      return;
    }
    if (i >= sorted.length) return;
    const p = sorted[i];
    const maxCount = Math.ceil(remaining / p.size);
    for (let c = maxCount; c >= 0; c--) {
      if (c > 0) combo.push({ ...p, count: c });
      search(i + 1, remaining - c * p.size, cost + c * p.price, combo);
      if (c > 0) combo.pop();
    }
  };
  search(0, need, 0, []);
  const qty = best.combo.reduce((s, p) => s + p.size * p.count, 0);
  return { ...best, qty };
}

export function groceryList(plan, ingredients, owned = {}) {
  const totals = aggregateIngredients(plan);
  const rows = ingredients
    .filter((ing) => totals[ing.id] > 0)
    .map((ing) => {
      const need = totals[ing.id];
      const packs = bestPacks(need, ing.packs);
      const isOwned = ing.pantryEligible && !!owned[ing.id];
      return { ing, need, packs, owned: isOwned, cost: isOwned ? 0 : packs.cost };
    });
  const spend = rows.reduce((s, r) => s + r.cost, 0);
  const fullCost = rows.reduce((s, r) => s + r.packs.cost, 0);
  return { rows, spend, fullCost };
}

export function defaultOwned(ingredients) {
  return Object.fromEntries(ingredients.filter((i) => i.pantryEligible).map((i) => [i.id, !!i.defaultOwned]));
}

export function formatQty(qty, unit) {
  if (unit === 'pc') return `${round(qty, 1)} ${round(qty, 1) === 1 ? 'egg' : 'eggs'}`;
  if (unit === 'slice') return `${round(qty, 1)} ${round(qty, 1) === 1 ? 'slice' : 'slices'}`;
  if (qty >= 1000) return `${round(qty / 1000, 2)} kg`;
  return `${round(qty, qty < 10 ? 1 : 0)} g`;
}
