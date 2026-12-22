import { Minus, Plus, X, Droplets } from 'lucide-react';
import { ingMap } from '../lib/store.js';
import { SAUCES, lineMacros, round } from '../lib/calc.js';

/**
 * Per-serving sauce adjuster. `base` = the recipe as written, `values` = current per-serving grams
 * for every sauce ({ mayo: 10, cheese_sauce: 0, … }). Calls onChange(id, grams).
 */
export default function SauceControls({ base, values, mult = 1, onChange }) {
  const kcal = (id, g) => lineMacros(ingMap[id], g * mult).kcal;
  const shown = SAUCES.filter((s) => values[s.id] > 0);
  const defOf = (id) => base.ingredients.find((l) => l.id === id)?.qty || 0;
  // mayo isn't in the pantry: only offer it back if the recipe itself uses it
  const addable = SAUCES.filter((s) => !(values[s.id] > 0) && (s.id !== 'mayo' || defOf('mayo') > 0));
  const delta = SAUCES.reduce((a, s) => a + kcal(s.id, values[s.id] || 0) - kcal(s.id, defOf(s.id)), 0);

  return (
    <section>
      <div className="mb-2 flex items-baseline justify-between">
        <div className="eyebrow flex items-center gap-1.5"><Droplets size={12} /> Sauces & oil {mult !== 1 && <span className="normal-case tracking-normal">· per serving</span>}</div>
        {Math.abs(delta) >= 1 && (
          <span className={`num text-xs font-semibold ${delta < 0 ? 'text-sage' : 'text-terracotta'}`}>
            {delta < 0 ? '−' : '+'}{round(Math.abs(delta))} kcal vs recipe
          </span>
        )}
      </div>
      <div className="card divide-y divide-line">
        {shown.length === 0 && <div className="px-3.5 py-3 text-sm text-ink-faint">No sauce — plain and lean.</div>}
        {shown.map((s) => {
          const g = values[s.id];
          const def = defOf(s.id);
          return (
            <div key={s.id} className="flex items-center gap-2 px-3.5 py-2.5">
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold">{ingMap[s.id].name}</div>
                <div className="num text-[11px] text-ink-faint">
                  ≈ {s.measure(g)} · {round(kcal(s.id, g))} kcal
                  {def > 0 && g !== def && <> · recipe {def} g</>}
                  {def === 0 && <> · added</>}
                </div>
              </div>
              <button onClick={() => onChange(s.id, Math.max(0, round(g - s.step, 1)))} className="grid h-8 w-8 place-items-center rounded-full border border-line bg-canvas text-ink-soft active:scale-95" aria-label={`Less ${ingMap[s.id].name}`}>
                <Minus size={14} />
              </button>
              <span className="num w-12 text-center text-sm font-bold">{g} g</span>
              <button onClick={() => onChange(s.id, Math.min(s.max, round(g + s.step, 1)))} disabled={g >= s.max} className="grid h-8 w-8 place-items-center rounded-full border border-line bg-canvas text-ink-soft active:scale-95 disabled:opacity-30" aria-label={`More ${ingMap[s.id].name}`}>
                <Plus size={14} />
              </button>
              <button onClick={() => onChange(s.id, 0)} className="ml-0.5 p-1 text-ink-faint hover:text-terracotta" aria-label={`Remove ${ingMap[s.id].name}`}>
                <X size={15} />
              </button>
            </div>
          );
        })}
      </div>
      {addable.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {addable.map((s) => {
            const def = defOf(s.id);
            const start = def > 0 ? def : s.id === 'chilli_oil' ? 3 : 10;
            return (
              <button key={s.id} onClick={() => onChange(s.id, start)} className="btn-ghost">
                <Plus size={12} /> {ingMap[s.id].name}
                <span className="num font-medium text-ink-faint">{def > 0 ? `· back to ${def} g` : `· ${start} g`}</span>
              </button>
            );
          })}
        </div>
      )}
      <p className="mt-2 text-[11px] leading-snug text-ink-faint">Chilli oil doubles as the cooking fat — keep at least 2–3 g if you’re frying.</p>
    </section>
  );
}

/** Current per-serving grams of each sauce in a (possibly adjusted) recipe. */
export function sauceValues(recipe) {
  return Object.fromEntries(SAUCES.map((s) => [s.id, recipe.ingredients.find((l) => l.id === s.id)?.qty || 0]));
}
