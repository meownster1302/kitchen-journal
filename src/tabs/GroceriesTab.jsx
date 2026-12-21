import { useMemo } from 'react';
import { Home, Eraser, AlertTriangle } from 'lucide-react';
import { ingredients } from '../lib/store.js';
import { BUDGET, groceryList, formatQty, round } from '../lib/calc.js';
import { Bar, CheckDot, Portal, rupee } from '../components/ui.jsx';

const CATEGORIES = ['Protein', 'Carbs', 'Veggies', 'Sauces & Spices'];

function unitPrice(ing) {
  const p = [...ing.packs].sort((a, b) => b.size - a.size)[0];
  if (ing.unit === 'pc') return `₹${round(p.price / p.size, 1)}/egg`;
  if (ing.unit === 'slice') return `₹${round(p.price / p.size, 1)}/slice`;
  return p.size >= 100 ? `₹${round((p.price / p.size) * 1000)}/kg` : `₹${round((p.price / p.size) * 100)}/100 g`;
}

export default function GroceriesTab({ app }) {
  const { plan, state, actions } = app;
  const list = useMemo(() => groceryList(plan, ingredients, state.owned), [plan, state.owned]);
  const checked = state.checked[state.week] || {};
  const toBuy = list.rows.filter((r) => !r.owned);
  const checkedCount = toBuy.filter((r) => checked[r.ing.id]).length;
  const remaining = BUDGET - list.spend;
  const over = remaining < 0;
  const pantrySaved = list.fullCost - list.spend;

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <div className="eyebrow">Shopping list · auto-built from your week</div>
          <h2 className="mt-0.5 font-serif text-[24px] leading-tight">Groceries</h2>
        </div>
        <button onClick={actions.clearChecked} disabled={!checkedCount} className="btn-ghost disabled:opacity-40">
          <Eraser size={13} /> Clear ticks
        </button>
      </div>

      <div className="num flex items-center justify-between rounded-xl border border-line bg-oat px-3.5 py-2.5 text-xs text-ink-soft">
        <span><b className="text-ink">{checkedCount}</b> of {toBuy.length} picked up</span>
        {pantrySaved > 0 && <span className="text-sage">Pantry saves {rupee(pantrySaved)}</span>}
      </div>

      {CATEGORIES.map((cat) => {
        const rows = list.rows.filter((r) => r.ing.category === cat);
        if (!rows.length) return null;
        const catCost = rows.reduce((s, r) => s + r.cost, 0);
        return (
          <section key={cat} className="animate-fadeUp">
            <div className="mb-2 flex items-baseline justify-between px-0.5">
              <h3 className="font-serif text-[19px]">{cat}</h3>
              <span className="num text-xs font-semibold text-ink-soft">{rupee(catCost)}</span>
            </div>
            <ul className="card divide-y divide-line overflow-hidden">
              {rows.map((r) => {
                const isChecked = !!checked[r.ing.id] && !r.owned;
                return (
                  <li key={r.ing.id} className={`flex items-start gap-3 px-3.5 py-3 transition-colors ${r.owned ? 'bg-canvas/50' : ''}`}>
                    <button
                      onClick={() => !r.owned && actions.toggleChecked(r.ing.id)}
                      disabled={r.owned}
                      className="mt-0.5 disabled:opacity-30"
                      aria-label={`Mark ${r.ing.name} bought`}
                    >
                      <CheckDot done={isChecked} />
                    </button>
                    <button onClick={() => !r.owned && actions.toggleChecked(r.ing.id)} className="min-w-0 flex-1 text-left">
                      <div className="flex items-baseline justify-between gap-2">
                        <span data-done={isChecked} className={`strike-anim text-[14px] font-semibold ${isChecked || r.owned ? 'text-ink-faint' : 'text-ink'}`}>
                          {r.ing.name}
                        </span>
                        <span className={`num shrink-0 text-[14px] font-bold ${r.owned ? 'text-ink-faint line-through' : ''}`}>{rupee(r.packs.cost)}</span>
                      </div>
                      <div className="num mt-0.5 text-[12px] text-ink-soft">
                        Need {formatQty(r.need, r.ing.unit)} → {r.packs.combo.map((c) => `${c.count} × ${c.label}`).join(' + ')}
                      </div>
                      <div className="num mt-0.5 text-[11px] text-ink-faint">
                        {unitPrice(r.ing)} · {r.ing.note}
                      </div>
                    </button>
                    {r.ing.pantryEligible && (
                      <button
                        onClick={() => actions.toggleOwned(r.ing.id)}
                        className={`mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-bold uppercase tracking-wide transition ${
                          r.owned ? 'border-sage bg-sage text-canvas' : 'border-line bg-canvas text-ink-faint hover:text-ink'
                        }`}
                        aria-pressed={r.owned}
                        title="Already own / pantry"
                      >
                        <Home size={11} /> {r.owned ? 'Own' : 'Buy'}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <p className="px-1 text-[11px] leading-relaxed text-ink-faint">
        Quantities are rounded up to the cheapest combination of real pack sizes. Prices are typical Bengaluru kirana / D-Mart retail and
        will drift a little week to week. Tap <b>Own</b> on staples you already have so they don’t count against the ₹700.
      </p>

      {/* Sticky budget meter */}
      <Portal>
      <div className="fixed bottom-[62px] left-1/2 z-20 w-full max-w-[440px] -translate-x-1/2 px-3 pb-2 sm:bottom-[86px]">
        <div className={`rounded-2xl border px-4 py-3 shadow-lift backdrop-blur-md transition-colors ${over ? 'border-danger/40 bg-[#FBE9E5]/95' : 'border-line bg-canvas/95'}`}>
          <div className="flex items-baseline justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
              {over && <AlertTriangle size={14} className="text-danger" />} Budget · {state.week === 'A' ? 'Week A' : 'Week B'}
            </span>
            <span className="num text-[15px] font-bold">
              <span className={over ? 'text-danger' : 'text-ink'}>{rupee(list.spend)}</span>
              <span className="text-ink-faint"> / {rupee(BUDGET)}</span>
            </span>
          </div>
          <Bar className="mt-2" value={list.spend} max={BUDGET} tone={over ? 'over' : 'ok'} />
          <div className={`num mt-1.5 text-right text-[11px] font-semibold ${over ? 'text-danger' : 'text-sage'}`}>
            {over ? `${rupee(-remaining)} over budget — swap a meal or mark a staple as owned` : `${rupee(remaining)} remaining`}
          </div>
        </div>
      </div>
      </Portal>
    </div>
  );
}
