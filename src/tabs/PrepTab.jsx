import { useMemo, useState } from 'react';
import { Timer, Package, RotateCcw, ChevronDown, Snowflake, CheckCircle2 } from 'lucide-react';
import { buildPrepSession, SESSIONS, SHELF_NOTES } from '../lib/prep.js';
import { PillToggle, Bar, CheckDot } from '../components/ui.jsx';
import { plans } from '../lib/store.js';

const defaultSession = () => {
  const d = new Date().getDay(); // 0 Sun … 6 Sat
  return d >= 3 && d <= 6 ? 'wed' : 'sun';
};

export default function PrepTab({ app }) {
  const { plan, state, actions } = app;
  const [sessionKey, setSessionKey] = useState(defaultSession);
  const [noteOpen, setNoteOpen] = useState(false);
  const week = state.week;
  const storeKey = `${week}-${sessionKey}`;
  const checks = state.prepChecks[storeKey] || {};

  const prep = useMemo(() => buildPrepSession(plan, week, sessionKey), [plan, week, sessionKey]);
  const done = prep.taskIds.filter((id) => checks[id]).length;
  const total = prep.taskIds.length;
  const allDone = total > 0 && done === total;

  return (
    <div className="space-y-4">
      <div>
        <div className="eyebrow">Batch Prep · {plans[week].label} · {plans[week].name}</div>
        <h2 className="mt-0.5 font-serif text-[24px] leading-tight">Two sessions, a whole week fed.</h2>
      </div>

      <PillToggle
        size="sm"
        value={sessionKey}
        onChange={setSessionKey}
        options={[
          { value: 'sun', label: 'Sunday Session', sub: '(Mon–Wed)', stack: true },
          { value: 'wed', label: 'Wednesday Session', sub: '(Thu–Sun)', stack: true },
        ]}
      />

      {/* Session header */}
      <section className={`card p-4 transition-colors duration-300 ${allDone ? 'border-sage/50 bg-sage-soft' : ''}`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="eyebrow">{prep.session.label} · covers {prep.session.range}</div>
            <div className="mt-1 font-serif text-xl leading-snug">
              {allDone ? 'All prepped. Enjoy the easy mornings.' : `${prep.session.days.length} days · ${prep.session.days.length * 3} meals`}
            </div>
          </div>
          <button onClick={() => actions.resetPrep(storeKey)} disabled={done === 0} className="btn-ghost shrink-0 disabled:opacity-40">
            <RotateCcw size={13} /> Reset checkmarks
          </button>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Metric Icon={Timer} value={`~${prep.minutes} min`} label="active prep" />
          <Metric Icon={Package} value={prep.boxes} label={`meal boxes${prep.pots ? ` + ${prep.pots} pots` : ''}`} />
          <Metric
            Icon={CheckCircle2}
            value={`${done} / ${total}`}
            label="tasks done"
            tone={allDone ? 'text-sage' : 'text-ink'}
          />
        </div>
        <Bar className="mt-3" value={done} max={Math.max(1, total)} tone={allDone ? 'ok' : 'warn'} />
        <div className="num mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-ink-faint">
          {prep.totalEggs > 0 && <span>{Math.round(prep.totalEggs * 10) / 10} eggs in window</span>}
          {prep.totalChicken > 0 && <span>{Math.round(prep.totalChicken)} g raw chicken</span>}
        </div>
      </section>

      {prep.sections.map((sec) => {
        const ids = sec.groups.flatMap((g) => g.tasks.map((t) => t.id));
        const secDone = ids.filter((id) => checks[id]).length;
        const complete = secDone === ids.length;
        return (
          <section key={sec.key} className="animate-fadeUp">
            <div className="mb-2 flex items-end justify-between px-0.5">
              <div>
                <h3 className={`font-serif text-[21px] leading-none transition-colors ${complete ? 'text-sage' : 'text-ink'}`}>{sec.title}</h3>
                <div className="mt-1 text-xs text-ink-faint">{sec.subtitle}</div>
              </div>
              <span className={`num rounded-full px-2 py-0.5 text-[11px] font-semibold transition-colors ${complete ? 'bg-sage text-canvas' : 'bg-oat text-ink-soft'}`}>
                {secDone}/{ids.length}
              </span>
            </div>
            <div className={`card overflow-hidden transition-colors duration-300 ${complete ? 'border-sage/40 bg-sage-soft/60' : ''}`}>
              {sec.groups.map((g, gi) => (
                <div key={gi} className={gi > 0 ? 'border-t border-line' : ''}>
                  {g.label && <div className="eyebrow px-4 pb-1 pt-3">{g.label}</div>}
                  <ul className="divide-y divide-line/70">
                    {g.tasks.map((t) => (
                      <Task key={t.id} task={t} done={!!checks[t.id]} onToggle={() => actions.togglePrep(storeKey, t.id)} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        );
      })}

      {/* Reheat & shelf-life */}
      <section className="card-light overflow-hidden">
        <button onClick={() => setNoteOpen((o) => !o)} className="flex w-full items-center justify-between px-4 py-3 text-left">
          <span className="flex items-center gap-2">
            <Snowflake size={15} className="text-sage" />
            <span className="font-serif text-[16px]">Reheat & Shelf-Life Note</span>
          </span>
          <ChevronDown size={18} className={`text-ink-faint transition-transform duration-300 ${noteOpen ? 'rotate-180' : ''}`} />
        </button>
        <div className={`grid transition-all duration-300 ease-out ${noteOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
          <div className="overflow-hidden">
            <dl className="space-y-2.5 border-t border-line px-4 py-3 text-[13px] leading-relaxed">
              {SHELF_NOTES[week].map(([k, v]) => (
                <div key={k}>
                  <dt className="font-semibold text-ink">{k}</dt>
                  <dd className="text-ink-soft">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}

function Task({ task, done, onToggle }) {
  return (
    <li>
      <button onClick={onToggle} className="flex w-full items-start gap-3 px-4 py-3 text-left transition active:bg-oat-deep/60">
        <span className="mt-0.5"><CheckDot done={done} /></span>
        <span className="min-w-0 flex-1">
          <span className="flex items-start justify-between gap-2">
            <span
              data-done={done}
              className={`strike-anim text-[14px] font-semibold leading-snug transition-colors duration-200 ${done ? 'text-ink-faint' : 'text-ink'}`}
            >
              <span className="num">{task.title}</span>
            </span>
            {task.badge && (
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${task.badge === 'Meal box' ? 'bg-sage-soft text-sage' : 'border border-line text-ink-faint'}`}>
                {task.badge}
              </span>
            )}
          </span>
          {task.meta && <span className={`num mt-0.5 block text-[12px] leading-snug transition-opacity ${done ? 'text-ink-faint/70' : 'text-ink-soft'}`}>{task.meta}</span>}
          {task.pots && <span className="num mt-1 block text-[11px] font-medium text-terracotta">{task.pots}</span>}
          {task.tip && !done && <span className="mt-1 block text-[11px] italic leading-snug text-ink-faint">{task.tip}</span>}
        </span>
      </button>
    </li>
  );
}

function Metric({ Icon, value, label, tone = 'text-ink' }) {
  return (
    <div className="rounded-xl border border-line bg-canvas px-2.5 py-2">
      <Icon size={14} className="text-terracotta" />
      <div className={`num mt-1 text-[15px] font-bold ${tone}`}>{value}</div>
      <div className="text-[10px] leading-tight text-ink-faint">{label}</div>
    </div>
  );
}
