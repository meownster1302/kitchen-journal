import { useMemo, useState } from 'react';
import { Clock, ChevronRight, Sunrise, Sun, Moon } from 'lucide-react';
import { ingMap, ingredients } from '../lib/store.js';
import { DAYS, MEALS, TARGETS, BUDGET, dayMacros, recipeMacros, groceryList, round } from '../lib/calc.js';
import { MacroChips, Bar, rupee } from '../components/ui.jsx';
import MealDrawer from '../components/MealDrawer.jsx';

const MEAL_META = {
  breakfast: { label: 'Breakfast', Icon: Sunrise },
  lunch: { label: 'Lunch', Icon: Sun },
  dinner: { label: 'Dinner', Icon: Moon },
};

const todayKey = () => DAYS[(new Date().getDay() + 6) % 7];

export function kcalTone(k) {
  return k >= TARGETS.kcalMin && k <= TARGETS.kcalMax ? 'ok' : k > TARGETS.kcalMax ? 'over' : 'warn';
}
export function proteinTone(p) {
  return p >= TARGETS.proteinMin ? 'ok' : 'warn';
}
const toneText = { ok: 'text-sage', warn: 'text-terracotta', over: 'text-danger', neutral: 'text-ink' };

export default function WeekTab({ app }) {
  const { plan, recipes, state, actions } = app;
  const [day, setDay] = useState(todayKey);
  const [open, setOpen] = useState(null); // meal key

  const days = useMemo(() => Object.fromEntries(DAYS.map((d) => [d, dayMacros(plan[d], ingMap)])), [plan]);
  const avg = useMemo(() => {
    const t = DAYS.reduce((a, d) => ({ kcal: a.kcal + days[d].kcal, protein: a.protein + days[d].protein }), { kcal: 0, protein: 0 });
    return { kcal: t.kcal / 7, protein: t.protein / 7 };
  }, [days]);
  const grocery = useMemo(() => groceryList(plan, ingredients, state.owned), [plan, state.owned]);
  const today = days[day];
  const spendTone = grocery.spend > BUDGET ? 'over' : 'ok';

  return (
    <div className="space-y-4">
      {/* Weekly summary */}
      <section className="card grid grid-cols-3 divide-x divide-line">
        <Stat label="Avg kcal / day" value={round(avg.kcal).toLocaleString('en-IN')} sub={`target ${TARGETS.kcal.toLocaleString('en-IN')}`} tone={kcalTone(avg.kcal)}>
          <Bar value={avg.kcal} max={1800} tone={kcalTone(avg.kcal)} markers={[TARGETS.kcalMin, TARGETS.kcalMax]} />
        </Stat>
        <Stat label="Avg protein" value={`${round(avg.protein)} g`} sub={`target ${TARGETS.proteinMin}–${TARGETS.proteinMax} g`} tone={proteinTone(avg.protein)}>
          <Bar value={avg.protein} max={TARGETS.proteinMax} tone={proteinTone(avg.protein)} markers={[TARGETS.proteinMin]} />
        </Stat>
        <Stat label="Grocery spend" value={rupee(grocery.spend)} sub={`of ${rupee(BUDGET)}`} tone={spendTone}>
          <Bar value={grocery.spend} max={BUDGET} tone={spendTone} />
        </Stat>
      </section>

      {/* Day selector */}
      <section className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4">
        {DAYS.map((d) => {
          const active = d === day;
          const t = kcalTone(days[d].kcal);
          return (
            <button
              key={d}
              onClick={() => setDay(d)}
              className={`flex min-w-[44px] flex-1 flex-col items-center rounded-2xl border px-1 py-2 transition-all duration-200 active:scale-[0.97] ${
                active ? 'border-terracotta bg-terracotta text-canvas shadow-soft' : 'border-line bg-canvas text-ink hover:bg-oat'
              }`}
            >
              <span className="text-[12px] font-semibold">{d}</span>
              <span className={`num mt-0.5 text-[10px] ${active ? 'text-canvas/80' : toneText[t]}`}>{round(days[d].kcal)}</span>
              {todayKey() === d && <span className={`mt-1 h-1 w-1 rounded-full ${active ? 'bg-canvas' : 'bg-terracotta'}`} />}
            </button>
          );
        })}
      </section>

      {/* Day totals */}
      <section className="card-light px-4 py-3.5">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif text-xl">{fullDay(day)}</h2>
          <span className="num text-xs text-ink-faint">C {round(today.carbs)}g · F {round(today.fat)}g</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-4">
          <div>
            <div className="num flex items-baseline justify-between text-xs">
              <span className="text-ink-soft">Calories</span>
              <span><b className={toneText[kcalTone(today.kcal)]}>{round(today.kcal)}</b><span className="text-ink-faint"> / {TARGETS.kcal}</span></span>
            </div>
            <Bar className="mt-1.5" value={today.kcal} max={TARGETS.kcalMax} tone={kcalTone(today.kcal)} markers={[TARGETS.kcalMin]} />
          </div>
          <div>
            <div className="num flex items-baseline justify-between text-xs">
              <span className="text-ink-soft">Protein</span>
              <span><b className={toneText[proteinTone(today.protein)]}>{round(today.protein)}g</b><span className="text-ink-faint"> / {TARGETS.proteinMin}g</span></span>
            </div>
            <Bar className="mt-1.5" value={today.protein} max={TARGETS.proteinMax} tone={proteinTone(today.protein)} markers={[TARGETS.proteinMin]} />
          </div>
        </div>
      </section>

      {/* Meals */}
      <section className="space-y-3">
        {MEALS.map((m, i) => {
          const slot = plan[day][m];
          const r = slot.recipe;
          const mac = recipeMacros(r, ingMap, slot.mult);
          const { label, Icon } = MEAL_META[m];
          return (
            <button
              key={m}
              onClick={() => setOpen(m)}
              style={{ animationDelay: `${i * 50}ms` }}
              className="card group block w-full animate-fadeUp p-4 text-left transition hover:border-ink-faint/50 active:scale-[0.99]"
            >
              <div className="flex items-center justify-between">
                <span className="eyebrow flex items-center gap-1.5"><Icon size={13} /> {label}</span>
                <span className="flex items-center gap-1.5">
                  {slot.sauces && <span className="rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-semibold text-sage">Sauce tweaked</span>}
                  {slot.swapped && <span className="rounded-full bg-terracotta-soft px-2 py-0.5 text-[10px] font-semibold text-terracotta-dark">Swapped</span>}
                  {slot.mult !== 1 && <span className="num rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold text-canvas">{slot.mult}×</span>}
                  <ChevronRight size={16} className="text-ink-faint transition group-hover:translate-x-0.5" />
                </span>
              </div>
              <h3 className="mt-1.5 font-serif text-[19px] leading-snug">{r.name}</h3>
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-soft">
                <span className="num inline-flex items-center gap-1 rounded-full bg-canvas px-2 py-0.5 font-medium"><Clock size={11} /> {r.prepMin} min</span>
                {r.tags.filter((t) => !/min$/.test(t)).map((t) => (
                  <span key={t} className={`rounded-full px-2 py-0.5 font-semibold ${t === 'Batch Prep' ? 'bg-sage-soft text-sage' : 'border border-line'}`}>{t}</span>
                ))}
              </div>
              <div className="mt-3"><MacroChips m={mac} compact /></div>
            </button>
          );
        })}
      </section>

      <MealDrawer
        open={!!open}
        onClose={() => setOpen(null)}
        day={day}
        meal={open}
        slot={open ? plan[day][open] : null}
        recipes={recipes}
        actions={actions}
      />
    </div>
  );
}

function Stat({ label, value, sub, tone, children }) {
  return (
    <div className="px-3 py-3">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">{label}</div>
      <div className={`num mt-1 text-[17px] font-bold ${toneText[tone]}`}>{value}</div>
      <div className="num mb-2 text-[10px] text-ink-faint">{sub}</div>
      {children}
    </div>
  );
}

const fullDay = (d) => ({ Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' })[d];
