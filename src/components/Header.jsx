import { useEffect, useRef, useState } from 'react';
import { MoreHorizontal, RotateCcw, CalendarX2 } from 'lucide-react';
import { PillToggle } from './ui.jsx';

export default function Header({ app, weekMeta, showWeek = true }) {
  const { state, actions } = app;
  const [menu, setMenu] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!menu) return;
    const close = (e) => ref.current && !ref.current.contains(e.target) && setMenu(false);
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [menu]);

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 px-4 pb-3 pt-[max(14px,env(safe-area-inset-top))] backdrop-blur-md">
      <div className="flex items-start justify-between">
        <div>
          <div className="eyebrow">{today} · Bengaluru</div>
          <h1 className="font-serif text-[26px] font-medium leading-tight tracking-tight">
            Kitchen <span className="italic text-terracotta">Journal</span>
          </h1>
        </div>
        <div className="relative" ref={ref}>
          <button
            onClick={() => setMenu((m) => !m)}
            className="rounded-full border border-line bg-canvas p-2 text-ink-soft transition hover:text-ink"
            aria-label="Settings"
          >
            <MoreHorizontal size={18} />
          </button>
          {menu && (
            <div className="absolute right-0 top-11 z-40 w-60 animate-fadeUp overflow-hidden rounded-card border border-line bg-canvas shadow-soft">
              <div className="border-b border-line px-4 py-2.5 eyebrow">Settings</div>
              <button
                onClick={() => {
                  actions.resetWeekPlan();
                  setMenu(false);
                }}
                className="flex w-full items-center gap-2.5 px-4 py-3 text-left text-sm hover:bg-oat"
              >
                <CalendarX2 size={16} className="text-ink-soft" />
                Undo swaps in {weekMeta.label}
              </button>
              <button
                onClick={() => {
                  if (confirm('Reset everything to default? This clears swaps, checklists, pantry toggles, custom recipes, your progress log and workout ticks.')) {
                    actions.resetAll();
                    setMenu(false);
                  }
                }}
                className="flex w-full items-center gap-2.5 border-t border-line px-4 py-3 text-left text-sm text-terracotta hover:bg-oat"
              >
                <RotateCcw size={16} />
                Reset to default
              </button>
            </div>
          )}
        </div>
      </div>
      {showWeek && <PillToggle
        className="mt-3"
        value={state.week}
        onChange={actions.setWeek}
        options={[
          { value: 'A', label: 'Week A', sub: '· Egg Week' },
          { value: 'B', label: 'Week B', sub: '· Chicken Week' },
        ]}
      />}
    </header>
  );
}
