import { readFileSync } from 'node:fs';
import { DAYS, BUDGET, indexById, resolvePlan, dayMacros, groceryList, defaultOwned, round } from '../src/lib/calc.js';

const load = (p) => JSON.parse(readFileSync(new URL(`../src/data/${p}`, import.meta.url)));
const ingredients = load('ingredients.json');
const recipes = load('recipes.json');
const plans = load('weeklyPlans.json');
const ingMap = indexById(ingredients);
const recipeMap = indexById(recipes);
const allowed = new Set(ingredients.map((i) => i.id));
let ok = true;

for (const r of recipes) {
  for (const l of r.ingredients) if (!allowed.has(l.id)) { ok = false; console.error(`✗ ${r.id} uses ${l.id}`); }
}
console.log(`${recipes.length} recipes, ${ingredients.length} ingredients\n`);

for (const w of ['A', 'B']) {
  const plan = resolvePlan(plans[w], {}, recipeMap);
  let k = 0, p = 0;
  console.log(`— ${plans[w].label} · ${plans[w].name}`);
  for (const d of DAYS) {
    const m = dayMacros(plan[d], ingMap);
    k += m.kcal; p += m.protein;
    console.log(`  ${d}: ${round(m.kcal)} kcal · P ${round(m.protein, 1)} · C ${round(m.carbs)} · F ${round(m.fat)}`);
  }
  const g = groceryList(plan, ingredients, defaultOwned(ingredients));
  for (const r of g.rows) {
    console.log(`    ${r.ing.name.padEnd(28)} need ${String(round(r.need, 1)).padStart(6)} ${r.ing.unit.padEnd(5)} → ${r.packs.combo.map((c) => `${c.count}×${c.label}`).join(' + ')} ₹${r.packs.cost}${r.owned ? ' (pantry)' : ''}`);
  }
  const avgK = round(k / 7), avgP = round(p / 7, 1);
  console.log(`  avg ${avgK} kcal · ${avgP} g protein · spend ₹${g.spend} / ₹${BUDGET} (incl. pantry ₹${g.fullCost})\n`);
  if (g.spend > BUDGET) { ok = false; console.error(`✗ ${w} over budget`); }
  if (avgK < 1350 || avgK > 1500) { ok = false; console.error(`✗ ${w} kcal out of range`); }
}
process.exit(ok ? 0 : 1);
