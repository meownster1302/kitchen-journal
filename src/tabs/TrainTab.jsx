import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, Backpack, Droplet, Laptop, Footprints, Dumbbell, Moon, StretchHorizontal, Info, Repeat } from 'lucide-react';
import { buildWeek, programWeek, PROGRAM_WEEKS } from '../lib/workout.js';
import { todayISO, fmtDate } from '../lib/health.js';
import { Bar, CheckDot } from '../components/ui.jsx';

const TYPE = {
  strength: { Icon: Dumbbell, cls: 'bg-terracotta text-canvas' },
  walk: { Icon: Footprints, cls: 'bg-sage text-canvas' },
  mobility: { Icon: StretchHorizontal, cls: 'bg-sage-soft text-sage' },
  rest: { Icon: Moon, cls: 'bg-oat-deep text-ink-soft' },
};
const todayDay = () => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];

export default function TrainTab({ app }) {
  const { state, actions } = app;
  const current = programWeek(state.profile.programStart, todayISO());
  const [abs, setAbs] = useState(current);
  const [open, setOpen] = useState(abs === current ? todayDay() : 'Mon');
  const wk = useMemo(() => buildWeek(abs), [abs]);
  const checks = state.workoutChecks;
  const key = (d) => `${abs}-${d}`;

  const active = wk.days.filter((d) => d.type !== 'rest');
  const doneCount = active.filter((d) => checks[key(d.day)]?.done).length;
  const strength = wk.days.filter((d) => d.type === 'strength');
  const strengthDone = strength.filter((d) => checks[key(d.day)]?.done).length;
  const weekStart = new Date(`${state.profile.programStart}T00:00:00`);
  weekStart.setDate(weekStart.getDate() + (abs - 1) * 7);

  return (
    <div className="space-y-4">
      <div>
        <div className="eyebrow">Home strength · lose fat, build muscle</div>
        <h2 className="mt-0.5 font-serif text-[24px] leading-tight">Training</h2>
      </div>

      {/* Week switcher */}
      <section className="card p-4">
        <div className="flex items-center justify-between">
          <button onClick={() => setAbs((a) => Math.max(1, a - 1))} disabled={abs === 1} className="rounded-full border border-line bg-canvas p-1.5 disabled:opacity-30" aria-label="Previous week"><ChevronLeft size={16} /></button>
          <div className="text-center">
            <div className="eyebrow">
              {wk.cycle > 1 && <span className="mr-1 inline-flex items-center gap-0.5"><Repeat size={10} />Cycle {wk.cycle} ·</span>}
              Week {wk.week} of {PROGRAM_WEEKS} {abs === current && '· this week'}
            </div>
            <div className="font-serif text-xl leading-tight">{wk.phase.name}</div>
            <div className="num text-[11px] text-ink-faint">from {fmtDate(weekStart.toISOString().slice(0, 10))}</div>
          </div>
          <button onClick={() => setAbs((a) => a + 1)} className="rounded-full border border-line bg-canvas p-1.5" aria-label="Next week"><ChevronRight size={16} /></button>
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{wk.phase.focus}</p>
        <div className="num mt-3 grid grid-cols-3 gap-2 text-center">
          <Mini label="Sets" value={wk.phase.sets} />
          <Mini label="Rest" value={wk.phase.rest} />
          <Mini label="Tempo" value={wk.phase.tempo.split(' · ')[0]} />
        </div>
        <div className="num mt-3 flex items-baseline justify-between text-xs">
          <span className="text-ink-soft">Strength {strengthDone}/{strength.length} · All sessions {doneCount}/{active.length}</span>
          {abs !== current && <button onClick={() => setAbs(current)} className="font-semibold text-terracotta">Jump to this week</button>}
        </div>
        <Bar className="mt-1.5" value={doneCount} max={active.length} tone={doneCount === active.length ? 'ok' : 'warn'} />
      </section>

      {/* Kit */}
      <section className="card-light p-4">
        <div className="eyebrow mb-2.5">This week’s kit</div>
        <ul className="space-y-2.5 text-[13px]">
          <li className="flex gap-3">
            <Backpack size={18} className="mt-0.5 shrink-0 text-terracotta" />
            <span><b className="num">Backpack ≈ {wk.load} kg</b> — {wk.packing}. Pack it tight with a towel so nothing shifts; wear both straps for carries.</span>
          </li>
          <li className="flex gap-3">
            <Droplet size={18} className="mt-0.5 shrink-0 text-terracotta" />
            <span><b>1 L bottles = 1 kg each</b>, filled to the top with water — your dumbbells for presses, raises and curls. Two is ideal.</span>
          </li>
          <li className="flex gap-3">
            <Laptop size={18} className="mt-0.5 shrink-0 text-terracotta" />
            <span><b>Laptop = your coach screen</b>, not a weight. Keep it on the table for this checklist and a rest timer, and out of the loaded backpack — it can crack.</span>
          </li>
        </ul>
      </section>

      {/* Days */}
      <section className="space-y-2">
        {wk.days.map((d) => {
          const c = checks[key(d.day)] || { done: false, ex: {} };
          const { Icon, cls } = TYPE[d.type];
          const isOpen = open === d.day;
          const exIds = d.exercises.map((e) => e.id);
          const exDone = exIds.filter((id) => c.ex?.[id]).length;
          const isToday = abs === current && todayDay() === d.day;
          return (
            <div key={d.day} className={`overflow-hidden rounded-card border transition-colors ${c.done ? 'border-sage/40 bg-sage-soft/60' : isToday ? 'border-terracotta/50 bg-oat' : 'border-line bg-oat'}`}>
              <div className="flex items-center gap-3 px-3.5 py-3">
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${cls}`}><Icon size={17} /></span>
                <button onClick={() => setOpen(isOpen ? null : d.day)} className="min-w-0 flex-1 text-left">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-ink-faint">{d.day}{isToday && ' · today'}</span>
                    {d.minutes > 0 && <span className="num text-[11px] text-ink-faint">~{d.minutes} min</span>}
                    {d.exercises.length > 0 && <span className="num text-[11px] text-ink-faint">· {exDone}/{exIds.length}</span>}
                  </div>
                  <div data-done={c.done} className={`strike-anim inline-block font-serif text-[17px] leading-snug ${c.done ? 'text-ink-faint' : ''}`}>{d.title}</div>
                  <div className="text-[12px] leading-snug text-ink-soft">{d.subtitle}</div>
                </button>
                {d.type !== 'rest' && (
                  <button onClick={() => actions.toggleWorkout(key(d.day), null, exIds.length ? exIds : null)} aria-label={`Mark ${d.title} done`}>
                    <CheckDot done={c.done} size={26} />
                  </button>
                )}
                {d.exercises.length > 0 && (
                  <button onClick={() => setOpen(isOpen ? null : d.day)} aria-label="Show exercises"><ChevronDown size={18} className={`text-ink-faint transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} /></button>
                )}
              </div>
              {d.exercises.length > 0 && (
                <div className={`grid transition-all duration-300 ease-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                  <div className="overflow-hidden">
                    <div className="border-t border-line bg-canvas/60 px-3.5 py-2 text-[11px] text-ink-soft">
                      <b>Warm-up 5 min:</b> march on the spot, arm circles, 10 bodyweight squats, 10 hip hinges.
                      {d.circuit && <> <b>Circuit:</b> do one set of each back to back, rest 90 s, repeat.</>}
                    </div>
                    <ul className="divide-y divide-line/70 bg-canvas/40">
                      {d.exercises.map((e, i) => {
                        const done = !!c.ex?.[e.id];
                        return (
                          <li key={e.id}>
                            <button onClick={() => actions.toggleWorkout(key(d.day), e.id, exIds)} className="flex w-full items-start gap-3 px-3.5 py-2.5 text-left active:bg-oat-deep/60">
                              <span className="mt-0.5"><CheckDot done={done} size={20} /></span>
                              <span className="min-w-0 flex-1">
                                <span className="flex items-baseline justify-between gap-2">
                                  <span data-done={done} className={`strike-anim text-[13.5px] font-semibold ${done ? 'text-ink-faint' : ''}`}>
                                    <span className="num mr-1 font-serif text-terracotta">{i + 1}</span>{e.name}
                                  </span>
                                  <span className="num shrink-0 text-[12px] font-bold">{e.prescription}</span>
                                </span>
                                {!done && <span className="mt-0.5 block text-[11px] leading-snug text-ink-faint"><span className="font-semibold text-ink-soft">{e.gear}.</span> {e.cue}</span>}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </section>

      <section className="card-light p-4 text-[12.5px] leading-relaxed text-ink-soft">
        <div className="eyebrow mb-2">How to progress</div>
        <ul className="list-disc space-y-1.5 pl-4">
          <li>If every set hits the top of the rep range with 2 reps to spare, add 1 bottle (1 kg) to the backpack next session.</li>
          <li>Walk 7,000–8,000 steps on most days — it burns more over a week than extra cardio sessions.</li>
          <li>Hit your protein (the meal plan does most of it) and sleep 7–8 h; that’s what turns training into muscle.</li>
          <li>Sharp or joint pain means stop that exercise and use the easier version. Muscle burn is fine.</li>
          <li>Retest push-ups and plank in week 8 and log them in Profile to see strength gains that the scale can’t show.</li>
        </ul>
        <p className="mt-2.5 flex gap-1.5 text-[11px] text-ink-faint"><Info size={13} className="mt-0.5 shrink-0" /> General fitness guidance, not medical advice.</p>
      </section>
    </div>
  );
}

function Mini({ label, value }) {
  return (
    <div className="rounded-xl border border-line bg-canvas px-2 py-1.5">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">{label}</div>
      <div className="text-[13px] font-bold">{value}</div>
    </div>
  );
}
