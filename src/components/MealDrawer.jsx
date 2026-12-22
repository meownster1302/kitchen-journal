import { useMemo, useState } from 'react';
import { Clock, RotateCcw, ArrowLeftRight, Check } from 'lucide-react';
import { Sheet, MacroChips } from './ui.jsx';
import SauceControls, { sauceValues } from './SauceControls.jsx';
import { ingMap } from '../lib/store.js';
import { recipeMacros, formatQty, round, SAUCE_IDS } from '../lib/calc.js';

const MULTS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const MEAL_LABEL = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner' };

export default function MealDrawer({ open, onClose, day, meal, slot, recipes, actions }) {
  const [showAll, setShowAll] = useState(false);
  const recipe = slot?.recipe;
  const mult = slot?.mult ?? 1;
  const macros = useMemo(() => (recipe ? recipeMacros(recipe, ingMap, mult) : null), [recipe, mult]);

  const options = useMemo(() => {
    if (!meal) return [];
    return recipes
      .filter((r) => showAll || r.meals.includes(meal))
      .map((r) => ({ r, m: recipeMacros(r, ingMap, mult) }));
  }, [recipes, meal, showAll, mult]);

  if (!recipe) return null;
  const changed = slot.swapped || mult !== 1 || !!slot.sauces;

  return (
    <Sheet
      open={open}
      onClose={onClose}
      eyebrow={`${day} · ${MEAL_LABEL[meal]}`}
      title={recipe.name}
      footer={
        <div className="flex items-center justify-between gap-3">
          <button
            disabled={!changed}
            onClick={() => actions.resetMeal(day, meal)}
            className="btn-ghost disabled:opacity-40"
          >
            <RotateCcw size={14} /> Reset to plan
          </button>
          <button onClick={onClose} className="rounded-full bg-ink px-5 py-2 text-sm font-semibold text-canvas active:scale-[0.97]">
            Done
          </button>
        </div>
      }
    >
      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
        <span className="inline-flex items-center gap-1"><Clock size={13} /> <span className="num">{recipe.prepMin} min</span></span>
        {recipe.tags.map((t) => (
          <span key={t} className="rounded-full border border-line px-2 py-0.5 font-medium">{t}</span>
        ))}
      </div>
      <div className="mt-3"><MacroChips m={macros} /></div>

      <section className="mt-5">
        <div className="eyebrow mb-2">Serving multiplier</div>
        <div className="grid grid-cols-6 gap-1 rounded-full border border-line bg-oat p-1">
          {MULTS.map((x) => (
            <button
              key={x}
              onClick={() => actions.setMeal(day, meal, { mult: x })}
              className={`num rounded-full py-1.5 text-xs font-semibold transition ${x === mult ? 'bg-terracotta text-canvas shadow-soft' : 'text-ink-soft hover:text-ink'}`}
            >
              {x}×
            </button>
          ))}
        </div>
      </section>

      <div className="mt-5">
        <SauceControls
          base={slot.baseRecipe}
          values={sauceValues(recipe)}
          mult={mult}
          onChange={(id, g) => actions.setMeal(day, meal, { sauces: { [id]: g } })}
        />
      </div>

      <section className="mt-5">
        <div className="eyebrow mb-2">Other ingredients · exact amounts</div>
        <ul className="card divide-y divide-line">
          {recipe.ingredients.filter((l) => !SAUCE_IDS.includes(l.id)).map((l) => {
            const ing = ingMap[l.id];
            const m = recipeMacros({ ingredients: [l] }, ingMap, mult);
            return (
              <li key={l.id} className="flex items-center justify-between px-3.5 py-2.5 text-sm">
                <span>{ing.name}</span>
                <span className="num flex items-baseline gap-3">
                  <span className="text-[11px] text-ink-faint">{round(m.kcal)} kcal</span>
                  <span className="w-20 text-right font-semibold">{formatQty(l.qty * mult, ing.unit)}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {recipe.steps?.length > 0 && (
        <section className="mt-5">
          <div className="eyebrow mb-2">Method</div>
          <ol className="space-y-2">
            {recipe.steps.map((s, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed text-ink-soft">
                <span className="num mt-0.5 font-serif text-terracotta">{i + 1}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <div className="eyebrow flex items-center gap-1.5"><ArrowLeftRight size={12} /> Swap for</div>
          <button onClick={() => setShowAll((s) => !s)} className="text-xs font-semibold text-terracotta">
            {showAll ? `${MEAL_LABEL[meal]} only` : 'Show all recipes'}
          </button>
        </div>
        <div className="space-y-2">
          {options.map(({ r, m }) => {
            const current = r.id === recipe.id;
            return (
              <button
                key={r.id}
                onClick={() => actions.setMeal(day, meal, { recipeId: r.id })}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition active:scale-[0.99] ${
                  current ? 'border-terracotta bg-terracotta-soft/50' : 'border-line bg-canvas hover:bg-oat'
                }`}
              >
                <div>
                  <div className="font-serif text-[15px] leading-snug">{r.name}</div>
                  <div className="num mt-0.5 text-[11px] text-ink-faint">
                    {r.prepMin} min · {r.protein === 'chicken' ? 'Chicken' : r.protein === 'egg' ? 'Egg' : 'Custom'}
                  </div>
                </div>
                <div className="num flex shrink-0 items-center gap-2 text-xs">
                  <span className="font-semibold">{round(m.kcal)}</span>
                  <span className="text-terracotta-dark">P {round(m.protein)}g</span>
                  {current && <Check size={16} className="text-terracotta" />}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </Sheet>
  );
}
