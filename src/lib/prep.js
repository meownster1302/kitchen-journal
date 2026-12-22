import { MEALS, aggregateIngredients, round } from './calc.js';

export const SESSIONS = {
  sun: { key: 'sun', label: 'Sunday Session', range: 'Mon–Wed', days: ['Mon', 'Tue', 'Wed'] },
  wed: { key: 'wed', label: 'Wednesday Session', range: 'Thu–Sun', days: ['Thu', 'Fri', 'Sat', 'Sun'] },
};

const MEAL_LABEL = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner' };
const COOKED = { rice: 3, pasta: 2.2, chicken: 0.75 }; // cooked weight ÷ raw weight
const r5 = (n) => Math.max(5, Math.round(n / 5) * 5);
const g = (n) => `${round(n)} g`;
const plural = (n, one, many = `${one}s`) => `${round(n, 1)} ${round(n, 1) === 1 ? one : many}`;
const mealRef = (s) => `${s.day} ${MEAL_LABEL[s.meal].toLowerCase()}`;
const qtyOf = (recipe, id, mult) => (recipe.ingredients.find((l) => l.id === id)?.qty || 0) * mult;

function eggMethod(recipe) {
  if (!recipe.batchPrep) return 'fresh';
  return recipe.eggPrep || 'scramble';
}

/**
 * Turn the resolved plan into an aggregated prep checklist for one session.
 * Pure function of (plan, week, sessionKey) so swaps / multipliers flow through live.
 */
export function buildPrepSession(plan, week, sessionKey) {
  const session = SESSIONS[sessionKey];
  const slots = [];
  for (const day of session.days) for (const meal of MEALS) {
    const s = plan[day][meal];
    if (s?.recipe) slots.push({ day, meal, ...s });
  }
  const totals = aggregateIngredients(plan, session.days);
  let minutes = 0;

  // ---------- 1. CHOP ----------
  const chop = [];
  if (totals.onion > 0) {
    const n = totals.onion;
    minutes += Math.max(2, (n / 100) * 2);
    chop.push({
      id: 'chop-onion', title: `Dice ${g(n)} onion`, meta: `≈ ${plural(Math.max(1, n / 110), 'medium onion')}`,
      tip: 'Airtight glass box lined with a dry kitchen towel; keeps 4–5 days. Keep raw-topping onion (toasts, sandwiches) in its own small box.',
    });
  }
  if (totals.garlic > 0) {
    const n = totals.garlic;
    minutes += Math.max(2, n / 6);
    chop.push({
      id: 'chop-garlic', title: `Peel & mince ${g(n)} garlic`, meta: `≈ ${Math.ceil(n / 4)} cloves`,
      tip: 'Small sealed jar in the fridge, 4–5 days. A few drops of the chilli oil on top stops it drying out.',
    });
  }
  if (totals.capsicum > 0) {
    const n = totals.capsicum;
    minutes += Math.max(2, (n / 100) * 1.5);
    chop.push({
      id: 'chop-capsicum', title: `Slice ${g(n)} capsicum`, meta: `≈ ${plural(Math.max(1, n / 120), 'medium capsicum', 'medium capsicums')}`,
      tip: 'Pat completely dry, store in a towel-lined box; stays crisp 4 days. Dice for fried rice, strips for pasta.',
    });
  }

  // ---------- 2. COOK ----------
  const carbs = [];
  if (totals.rice > 0) {
    minutes += 8;
    carbs.push({
      id: 'carb-rice', title: `Cook ${g(totals.rice)} raw rice`, meta: `→ ≈ ${g(totals.rice * COOKED.rice)} cooked`,
      tip: 'Rinse twice, 1 : 2 water. Spread on a plate to cool fast and refrigerate within 1 hour — day-old rice makes the best fried rice.',
    });
  }
  if (totals.pasta > 0) {
    minutes += 6;
    carbs.push({
      id: 'carb-pasta', title: `Boil ${g(totals.pasta)} dry pasta al dente`, meta: `→ ≈ ${g(totals.pasta * COOKED.pasta)} cooked`,
      tip: 'Pull it 1 min early so it doesn’t go soft on reheating. Drain, spread out to cool; rinse only the portion for pasta salad.',
    });
  }
  if (totals.bread > 0) {
    carbs.push({
      id: 'carb-bread', title: `Keep ${plural(totals.bread, 'slice')} of bread ready`, meta: 'No batch cooking — toast fresh',
      tip: 'Freeze the slices for the back half of the window; they toast straight from frozen.',
    });
  }

  const protein = [];
  // Eggs
  const eggSlots = slots.map((s) => ({ ...s, eggs: qtyOf(s.recipe, 'egg', s.mult) })).filter((s) => s.eggs > 0);
  const totalEggs = eggSlots.reduce((a, s) => a + s.eggs, 0);
  const byMethod = (m) => eggSlots.filter((s) => eggMethod(s.recipe) === m);
  const sum = (list) => list.reduce((a, s) => a + s.eggs, 0);
  const refs = (list) => list.map((s) => `${s.recipe.name} (${mealRef(s)})`).join(' · ');

  const boil = byMethod('boil');
  if (boil.length) {
    minutes += 4;
    protein.push({
      id: 'egg-boil', title: `Hard-boil ${plural(sum(boil), 'egg')}`, meta: refs(boil),
      tip: 'Cold water start, 10 min from boil, straight into ice water. Store unpeeled — up to 7 days.',
    });
  }
  const marinate = byMethod('marinate');
  if (marinate.length) {
    const oil = marinate.reduce((a, s) => a + qtyOf(s.recipe, 'chilli_oil', s.mult), 0);
    const garlic = marinate.reduce((a, s) => a + qtyOf(s.recipe, 'garlic', s.mult), 0);
    minutes += 7;
    protein.push({
      id: 'egg-marinate', title: `Jammy-boil & marinate ${plural(sum(marinate), 'egg')}`,
      meta: `7 min boil · ${g(oil)} chilli oil + ${g(garlic)} garlic + salt · ${refs(marinate)}`,
      tip: 'Peel, then marinate in one jar, turning once. Ready in 8 hrs; best within 4 days.',
    });
  }
  const scramble = byMethod('scramble');
  if (scramble.length) {
    const groups = {};
    for (const s of scramble) (groups[s.recipe.id] ||= { recipe: s.recipe, slots: [] }).slots.push(s);
    for (const { recipe, slots: gs } of Object.values(groups)) {
      minutes += 6 + gs.length * 2;
      protein.push({
        id: `egg-batch-${recipe.id}`, title: `Batch-cook ${recipe.name} ×${round(gs.reduce((a, s) => a + s.mult, 0), 2)}`,
        meta: `Scramble ${plural(sum(gs), 'egg')} into the base · ${gs.map(mealRef).join(' · ')}`,
        tip: 'Cook in one wide pan, slightly underdone — it finishes when you reheat.',
      });
    }
  }
  const fresh = byMethod('fresh');
  if (fresh.length) {
    protein.push({
      id: 'egg-fresh', title: `Set aside ${plural(sum(fresh), 'egg')} for fresh cooking`, meta: refs(fresh),
      tip: 'Toasts, omelettes and fried-egg toppings are cooked on the day — just keep these eggs at the front of the shelf.',
    });
  }

  // Chicken
  const chickenSlots = slots.map((s) => ({ ...s, chicken: qtyOf(s.recipe, 'chicken', s.mult) })).filter((s) => s.chicken > 0);
  const totalChicken = chickenSlots.reduce((a, s) => a + s.chicken, 0);
  if (totalChicken > 0) {
    const allowance = (id) => chickenSlots.reduce((a, s) => a + qtyOf(s.recipe, id, s.mult), 0);
    const per500 = totalChicken / 500;
    const season = {
      salt: Math.min(allowance('salt'), 5 * per500),
      pepper: Math.min(allowance('pepper'), 2 * per500),
      oregano: Math.min(allowance('oregano'), 1.5 * per500),
      oil: Math.min(allowance('chilli_oil'), 10 * per500),
    };
    const batches = Math.max(1, Math.ceil(totalChicken / 600));
    minutes += 4 * per500 + 3 + batches * 7 + 3;
    const seasonParts = [
      season.salt > 0 && `${round(season.salt, 1)} g salt`,
      season.pepper > 0 && `${round(season.pepper, 1)} g pepper`,
      season.oregano > 0 && `${round(season.oregano, 1)} g oregano`,
      season.oil > 0 && `${round(season.oil, 1)} g chilli oil`,
    ].filter(Boolean);
    protein.push(
      {
        id: 'chk-dice', title: `Dice ${g(totalChicken)} chicken breast`, meta: '2 cm cubes · trim any fat · pat dry',
        tip: 'Use a separate board for raw chicken and wash it in hot soapy water straight after.',
      },
      {
        id: 'chk-season', title: 'Season in one bowl', meta: seasonParts.join(' · ') || 'Salt & pepper to taste',
        tip: 'Drawn from the recipes’ own allowance, so macros stay accurate. Rest 10 min while the pan heats.',
      },
      {
        id: 'chk-cook', title: `Sear in one pan — ${plural(batches, 'batch', 'batches')}`, meta: '6–7 min per batch on high, until no pink inside',
        tip: 'Don’t crowd the pan: single layer, leave untouched 2 min for colour, then toss.',
      },
      {
        id: 'chk-divide', title: `Cool 20 min, then divide ≈ ${g(totalChicken * COOKED.chicken)} cooked`,
        meta: chickenSlots.map((s) => `${mealRef(s)} ${g(s.chicken * COOKED.chicken)}`).join(' · '),
        tip: 'Cooked weight ≈ 75 % of raw. Portion straight into the meal boxes below.',
      }
    );
  }

  // ---------- 3. PORTION & PACK ----------
  const portion = [];
  let boxes = 0;
  let pots = 0;
  for (const s of slots) {
    const { recipe, mult } = s;
    const parts = [];
    const rice = qtyOf(recipe, 'rice', mult);
    const pasta = qtyOf(recipe, 'pasta', mult);
    const bread = qtyOf(recipe, 'bread', mult);
    const chicken = qtyOf(recipe, 'chicken', mult);
    const eggs = qtyOf(recipe, 'egg', mult);
    const veg = ['onion', 'capsicum'].reduce((a, id) => a + qtyOf(recipe, id, mult), 0);
    const mayo = qtyOf(recipe, 'mayo', mult);
    const cheese = qtyOf(recipe, 'cheese_sauce', mult);
    if (rice) parts.push(`${g(rice * COOKED.rice)} cooked rice`);
    if (pasta) parts.push(`${g(pasta * COOKED.pasta)} cooked pasta`);
    if (chicken) parts.push(`${g(chicken * COOKED.chicken)} chicken`);
    if (eggs) {
      const m = eggMethod(recipe);
      parts.push(m === 'fresh' ? `${plural(eggs, 'egg')} (cook fresh)` : m === 'scramble' ? `${plural(eggs, 'egg')} scrambled in` : `${plural(eggs, m === 'marinate' ? 'marinated egg' : 'boiled egg')}`);
    }
    if (veg) parts.push(`${g(veg)} chopped veg`);
    if (bread) parts.push(`${plural(bread, 'slice')} bread`);
    const sauces = [];
    if (mayo) sauces.push(`${g(mayo)} mayo`);
    if (cheese) sauces.push(`${g(cheese)} cheese-chilli spread`);
    const isBox = recipe.batchPrep || rice > 0 || pasta > 0;
    if (isBox) boxes += 1;
    pots += sauces.length;
    minutes += isBox ? 1 : 0.5;
    portion.push({
      id: `pack-${s.day}-${s.meal}`,
      title: `${s.day} · ${MEAL_LABEL[s.meal]} — ${recipe.name}${mult !== 1 ? ` ×${mult}` : ''}`,
      meta: parts.join(' · '),
      badge: isBox ? 'Meal box' : 'Grab kit',
      pots: sauces.length ? `Sauce pot: ${sauces.join(' + ')} — pack separately` : null,
    });
  }

  const sections = [
    { key: 'chop', title: '1. Chop', subtitle: 'Veggies for the whole window', groups: [{ tasks: chop }] },
    {
      key: 'cook', title: '2. Cook', subtitle: 'Base carbs, then protein',
      groups: [
        { label: 'Base carbs', tasks: carbs },
        { label: totalChicken > 0 ? 'Protein — chicken & eggs' : 'Protein — eggs', tasks: protein },
      ],
    },
    { key: 'portion', title: '3. Portion', subtitle: 'Pack & label for grab-and-go mornings', groups: [{ tasks: portion }] },
  ].map((sec) => ({ ...sec, groups: sec.groups.filter((gr) => gr.tasks.length) }))
    .filter((sec) => sec.groups.length);

  return {
    session, sections, minutes: r5(minutes), boxes, pots, totalEggs, totalChicken,
    taskIds: sections.flatMap((s) => s.groups.flatMap((gr) => gr.tasks.map((t) => t.id))),
    week,
  };
}

export const SHELF_NOTES = {
  A: [
    ['Boiled eggs', 'Unpeeled: up to 7 days in the fridge. Peel only on the day you eat them.'],
    ['Marinated eggs', 'Best within 4 days; keep fully submerged and turn once a day.'],
    ['Cooked rice & pasta', 'Fridge-safe 3–4 days. Reheat once only, until steaming, with a splash of water. For the Wednesday session, freeze the Sunday box and thaw it overnight.'],
    ['Egg fried rice / egg pasta', 'Eat within 3 days. Microwave covered, stir halfway.'],
    ['Cheese & chilli spread', 'Always in a separate pot — spread it on cold toast, or stir it through pasta and rice after reheating, so nothing goes soggy. Keep the jar refrigerated once opened.'],
    ['Korean chilli oil', 'Keep the jar sealed at room temperature away from the stove; spoon from the bottom to get the crunchy chilli bits.'],
  ],
  B: [
    ['Cooked chicken', 'Fridge-safe 3–4 days in sealed boxes. From the Wednesday session, freeze the Sat/Sun portions and thaw overnight in the fridge.'],
    ['Reheating chicken', 'Until piping hot all the way through (≈ 2 min in the microwave, stir halfway). Reheat once only.'],
    ['Cooked rice', 'Cool within 1 hour, refrigerate 3–4 days, reheat once with a splash of water.'],
    ['Eggs', 'Fried-egg toppings and scrambles are cooked fresh — they take 3 minutes and taste far better.'],
    ['Cheese & chilli spread', 'Pack in a separate pot. Stir it into the chicken rice after it’s hot — it splits if boiled — and spread it cold on toast.'],
  ],
};
