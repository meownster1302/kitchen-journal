import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Settings2, Scale, Flame, Beef, Ruler, Target, Info, TrendingDown, TrendingUp } from 'lucide-react';
import { ingMap } from '../lib/store.js';
import { DAYS, dayMacros, round } from '../lib/calc.js';
import {
  ACTIVITY, bmi, bmiCategory, bmr, tdee, bodyFatEstimate, waistToHeight, waistToHip,
  weightForBmi, cmToFtIn, ftInToCm, todayISO, fmtDate, mondayOf,
} from '../lib/health.js';
import { Bar, Sheet } from '../components/ui.jsx';
import WeightChart from '../components/WeightChart.jsx';

const toneText = { ok: 'text-sage', warn: 'text-terracotta', over: 'text-danger' };
const toneBg = { ok: 'bg-sage-soft text-sage', warn: 'bg-terracotta-soft text-terracotta-dark', over: 'bg-[#FBE2DD] text-danger' };

export default function ProfileTab({ app }) {
  const { state, plan, actions } = app;
  const { profile, logs } = state;
  const [editing, setEditing] = useState(null); // log entry or 'new'
  const [settings, setSettings] = useState(false);

  const sorted = useMemo(() => [...logs].sort((a, b) => a.date.localeCompare(b.date)), [logs]);
  const latest = sorted[sorted.length - 1];
  const first = sorted[0];
  const kg = latest?.weight || 0;
  const lastWaist = [...sorted].reverse().find((l) => l.waist)?.waist;
  const lastHip = [...sorted].reverse().find((l) => l.hip)?.hip;

  const b = bmi(kg, profile.heightCm);
  const cat = bmiCategory(b);
  const rest = bmr(profile, kg);
  const maint = tdee(profile, kg);
  const planKcal = useMemo(() => DAYS.reduce((a, d) => a + dayMacros(plan[d], ingMap).kcal, 0) / 7, [plan]);
  const deficit = maint - planKcal;
  const weeklyLoss = (deficit * 7) / 7700;
  const proteinTarget = [1.2, 1.6].map((f) => round(f * profile.goalKg));
  const healthyLo = weightForBmi(18.5, profile.heightCm);
  const healthyHi = weightForBmi(24.9, profile.heightCm);
  const asiaHi = weightForBmi(22.9, profile.heightCm);
  const whtr = waistToHeight(lastWaist, profile.heightCm);
  const whr = waistToHip(lastWaist, lastHip, profile.sex);
  const bf = bodyFatEstimate(profile, b);
  const change = latest && first ? latest.weight - first.weight : 0;

  const milestones = [
    { label: '5 % down', value: round(first.weight * 0.95, 1) },
    { label: '10 % down', value: round(first.weight * 0.9, 1) },
    { label: 'Goal', value: profile.goalKg },
  ];
  const next = milestones.find((m) => kg > m.value);
  const goalProgress = first.weight > profile.goalKg ? (first.weight - kg) / (first.weight - profile.goalKg) : 1;
  const { ft, inch } = cmToFtIn(profile.heightCm);

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <div className="eyebrow">{profile.name ? `${profile.name} · ` : ''}{profile.sex === 'female' ? 'Woman' : 'Man'} · {profile.age} · {ft}′{inch}″</div>
          <h2 className="mt-0.5 font-serif text-[24px] leading-tight">Profile & Progress</h2>
        </div>
        <button onClick={() => setSettings(true)} className="btn-ghost"><Settings2 size={13} /> Details</button>
      </div>

      {/* Hero */}
      <section className="card p-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="eyebrow flex items-center gap-1"><Scale size={12} /> Weight</div>
            <div className="num mt-1 font-serif text-[34px] leading-none">{kg}<span className="ml-1 font-sans text-sm text-ink-faint">kg</span></div>
            <div className={`num mt-1.5 inline-flex items-center gap-1 text-xs font-semibold ${change < 0 ? 'text-sage' : change > 0 ? 'text-terracotta' : 'text-ink-faint'}`}>
              {change < 0 ? <TrendingDown size={13} /> : change > 0 ? <TrendingUp size={13} /> : null}
              {change === 0 ? 'Starting point' : `${change > 0 ? '+' : ''}${round(change, 2)} kg since ${fmtDate(first.date)}`}
            </div>
          </div>
          <div>
            <div className="eyebrow">BMI</div>
            <div className={`num mt-1 font-serif text-[34px] leading-none ${toneText[cat.tone]}`}>{round(b, 1)}</div>
            <div className="mt-1.5 flex flex-wrap gap-1">
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${toneBg[cat.tone]}`}>WHO: {cat.who}</span>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${toneBg[cat.tone]}`}>Asian: {cat.asia}</span>
            </div>
          </div>
        </div>
        <BmiScale value={b} />
        <p className="mt-2 text-[11px] leading-relaxed text-ink-faint">
          Healthy for {ft}′{inch}″: <b className="num text-ink-soft">{round(healthyLo, 1)}–{round(healthyHi, 1)} kg</b> (WHO) or up to{' '}
          <b className="num text-ink-soft">{round(asiaHi, 1)} kg</b> on the Asian cut-offs used in India. BMI doesn’t see muscle — your waist and strength checks matter as much.
        </p>
      </section>

      {/* Milestones */}
      <section className="card-light p-4">
        <div className="flex items-baseline justify-between">
          <div className="eyebrow flex items-center gap-1"><Target size={12} /> Goal · {profile.goalKg} kg</div>
          <span className="num text-xs text-ink-soft">{round(Math.max(0, kg - profile.goalKg), 1)} kg to go</span>
        </div>
        <Bar className="mt-2.5" value={Math.max(0, goalProgress)} max={1} tone="ok" markers={milestones.slice(0, 2).map((m) => (first.weight - m.value) / (first.weight - profile.goalKg))} />
        <div className="mt-3 grid grid-cols-3 gap-2">
          {milestones.map((m) => {
            const hit = kg <= m.value;
            return (
              <div key={m.label} className={`rounded-xl border px-2.5 py-2 ${hit ? 'border-sage/50 bg-sage-soft' : next === m ? 'border-terracotta/50 bg-canvas' : 'border-line bg-canvas'}`}>
                <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">{m.label}</div>
                <div className={`num text-[15px] font-bold ${hit ? 'text-sage' : 'text-ink'}`}>{m.value} kg</div>
                <div className="text-[10px] text-ink-faint">{hit ? 'Reached ✓' : next === m ? 'Next up' : ''}</div>
              </div>
            );
          })}
        </div>
        {weeklyLoss > 0.05 && next && (
          <p className="num mt-2.5 text-[11px] text-ink-soft">
            At ~{round(weeklyLoss, 2)} kg/week, {next.label.toLowerCase()} is roughly {Math.ceil((kg - next.value) / weeklyLoss)} weeks away. Expect the scale to wobble day to day — watch the trend.
          </p>
        )}
      </section>

      {/* Trend */}
      <section className="card p-4">
        <div className="flex items-center justify-between">
          <div className="eyebrow">Weight trend</div>
          <button onClick={() => setEditing('new')} className="inline-flex items-center gap-1 rounded-full bg-terracotta px-3 py-1.5 text-xs font-semibold text-canvas active:scale-[0.97]">
            <Plus size={13} /> Log progress
          </button>
        </div>
        <div className="mt-2">
          <WeightChart logs={sorted} reference={next ? { value: next.value, label: next.label } : null} />
        </div>
        {sorted.length < 3 && <p className="text-[11px] text-ink-faint">Log once a week — same day, morning, after the loo, before breakfast — and the trend line fills in.</p>}
      </section>

      {/* Health numbers */}
      <section>
        <h3 className="mb-2 px-0.5 font-serif text-[19px]">Health numbers</h3>
        <div className="grid grid-cols-2 gap-2">
          <Tile Icon={Flame} label="Maintenance" value={`${round(maint)} kcal`} sub={`${ACTIVITY[profile.activity].label}; resting ${round(rest)}`} />
          <Tile
            Icon={TrendingDown}
            label="Your meal plan"
            value={`${round(planKcal)} kcal`}
            sub={deficit > 0 ? `≈ ${round(deficit)} kcal/day deficit → ~${round(weeklyLoss, 2)} kg/wk` : 'At or above maintenance'}
            tone={deficit > 250 && deficit < 750 ? 'ok' : 'warn'}
          />
          <Tile Icon={Beef} label="Protein target" value={`${proteinTarget[0]}–${proteinTarget[1]} g`} sub="1.2–1.6 g per kg of goal weight" />
          <Tile
            Icon={Ruler}
            label="Waist ÷ height"
            value={whtr ? round(whtr.value, 2) : '—'}
            sub={whtr ? `${whtr.label} (aim < 0.50)` : 'Add your waist in a log entry'}
            tone={whtr?.tone}
          />
          <Tile label="Waist ÷ hip" value={whr ? round(whr.value, 2) : '—'} sub={whr ? whr.label : 'Add waist + hip'} tone={whr?.tone} />
          <Tile label="Body fat (est.)" value={`~${round(bf)} %`} sub="From BMI — rough ±5 %. Trend matters, not the number." />
        </div>
      </section>

      {/* Log history */}
      <section>
        <h3 className="mb-2 px-0.5 font-serif text-[19px]">Log</h3>
        <ul className="card divide-y divide-line overflow-hidden">
          {[...sorted].reverse().map((l, i, arr) => {
            const prev = arr[i + 1];
            const d = prev ? l.weight - prev.weight : 0;
            return (
              <li key={l.id} className="flex items-start gap-3 px-3.5 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[13px] font-semibold">{fmtDate(l.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    <span className="num text-[14px] font-bold">
                      {l.weight} kg
                      {prev && <span className={`ml-1.5 text-[11px] font-semibold ${d <= 0 ? 'text-sage' : 'text-terracotta'}`}>{d > 0 ? '+' : ''}{round(d, 2)}</span>}
                    </span>
                  </div>
                  <div className="num mt-0.5 flex flex-wrap gap-x-2.5 text-[11px] text-ink-soft">
                    <span>BMI {round(bmi(l.weight, profile.heightCm), 1)}</span>
                    {l.waist && <span>Waist {l.waist} cm</span>}
                    {l.hip && <span>Hip {l.hip} cm</span>}
                    {l.pushups != null && l.pushups !== '' && <span>Push-ups {l.pushups}</span>}
                    {l.plank != null && l.plank !== '' && <span>Plank {l.plank}s</span>}
                    {l.sleep && <span>Sleep {l.sleep}h</span>}
                    {l.energy && <span>Energy {l.energy}/5</span>}
                  </div>
                  {l.note && <div className="mt-0.5 text-[11px] italic text-ink-faint">{l.note}</div>}
                </div>
                <button onClick={() => setEditing(l)} className="p-1 text-ink-faint hover:text-ink" aria-label="Edit entry"><Pencil size={14} /></button>
              </li>
            );
          })}
        </ul>
      </section>

      <p className="flex gap-2 px-1 text-[11px] leading-relaxed text-ink-faint">
        <Info size={14} className="mt-0.5 shrink-0" />
        General guidance from standard formulas, not medical advice. If you have PCOS, thyroid issues, joint pain or anything that worries you, check with a doctor before changing your diet or training.
      </p>

      {editing && (
        <LogSheet
          entry={editing === 'new' ? null : editing}
          last={latest}
          canDelete={editing !== 'new' && logs.length > 1}
          onClose={() => setEditing(null)}
          onSave={(e) => { actions.saveLog(e); setEditing(null); }}
          onDelete={(id) => { actions.deleteLog(id); setEditing(null); }}
        />
      )}
      {settings && <ProfileSheet profile={profile} onClose={() => setSettings(false)} onSave={(p) => { actions.updateProfile(p); setSettings(false); }} />}
    </div>
  );
}

function BmiScale({ value }) {
  const min = 15, max = 40;
  const pos = (v) => `${((Math.min(max, Math.max(min, v)) - min) / (max - min)) * 100}%`;
  const bands = [
    { from: 15, to: 18.5, cls: 'bg-terracotta-soft' },
    { from: 18.5, to: 23, cls: 'bg-sage' },
    { from: 23, to: 25, cls: 'bg-sage/50' },
    { from: 25, to: 30, cls: 'bg-terracotta/60' },
    { from: 30, to: 40, cls: 'bg-terracotta' },
  ];
  return (
    <div className="mt-4">
      <div className="relative h-2">
        <div className="flex h-2 gap-[2px] overflow-hidden rounded-full">
          {bands.map((bd) => <div key={bd.from} className={bd.cls} style={{ width: `${((bd.to - bd.from) / (max - min)) * 100}%` }} />)}
        </div>
        <span className="absolute -top-1 h-4 w-1 -translate-x-1/2 rounded-full bg-ink ring-2 ring-oat transition-all duration-500" style={{ left: pos(value) }} />
      </div>
      <div className="num relative mt-1 h-3 text-[9px] text-ink-faint">
        {[18.5, 23, 25, 30, 35].map((v) => <span key={v} className="absolute -translate-x-1/2" style={{ left: pos(v) }}>{v}</span>)}
      </div>
    </div>
  );
}

function Tile({ Icon, label, value, sub, tone }) {
  return (
    <div className="rounded-card border border-line bg-canvas px-3 py-2.5">
      <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-ink-faint">{Icon && <Icon size={12} className="text-terracotta" />}{label}</div>
      <div className={`num mt-1 text-[17px] font-bold ${tone ? toneText[tone] : 'text-ink'}`}>{value}</div>
      <div className="num mt-0.5 text-[10.5px] leading-snug text-ink-faint">{sub}</div>
    </div>
  );
}

function Field({ label, unit, children }) {
  return (
    <label className="block">
      <span className="eyebrow">{label}{unit && <span className="normal-case tracking-normal"> ({unit})</span>}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

function LogSheet({ entry, last, canDelete, onClose, onSave, onDelete }) {
  const [f, setF] = useState(() => entry ? { ...entry } : { date: todayISO(), weight: last?.weight ?? '', waist: '', hip: '', pushups: '', plank: '', sleep: '', energy: '', note: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => { setF((x) => ({ ...x, [k]: e.target.value })); setErr(''); };
  const num = (v) => (v === '' || v == null ? undefined : Number(v));
  const save = () => {
    const w = Number(f.weight);
    if (!f.date) return setErr('Pick a date.');
    if (!(w > 25 && w < 250)) return setErr('Enter your weight in kg.');
    const clean = {
      id: entry?.id || `log-${Date.now().toString(36)}`, date: f.date, weight: round(w, 2),
      waist: num(f.waist), hip: num(f.hip), pushups: num(f.pushups), plank: num(f.plank), sleep: num(f.sleep), energy: num(f.energy),
      note: f.note?.trim() || undefined,
    };
    onSave(Object.fromEntries(Object.entries(clean).filter(([, v]) => v !== undefined && !Number.isNaN(v))));
  };
  return (
    <Sheet
      open
      onClose={onClose}
      eyebrow="Weekly check-in"
      title={entry ? 'Edit entry' : 'Log progress'}
      footer={
        <div className="space-y-2">
          {err && <div className="text-xs font-semibold text-danger">{err}</div>}
          <div className="flex gap-2">
            {canDelete && (
              <button onClick={() => confirm('Delete this entry?') && onDelete(entry.id)} className="btn-ghost text-terracotta"><Trash2 size={13} /> Delete</button>
            )}
            <button onClick={save} className="flex-1 rounded-full bg-terracotta py-2.5 text-sm font-semibold text-canvas active:scale-[0.99]">Save</button>
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="Date"><input type="date" className="field num" value={f.date} max={todayISO()} onChange={set('date')} /></Field>
        <Field label="Weight" unit="kg"><input type="number" step="0.05" inputMode="decimal" className="field num" value={f.weight} onChange={set('weight')} /></Field>
        <Field label="Waist" unit="cm, at navel"><input type="number" step="0.5" inputMode="decimal" className="field num" value={f.waist ?? ''} onChange={set('waist')} placeholder="optional" /></Field>
        <Field label="Hips" unit="cm, widest"><input type="number" step="0.5" inputMode="decimal" className="field num" value={f.hip ?? ''} onChange={set('hip')} placeholder="optional" /></Field>
      </div>
      <div className="mt-4 eyebrow">Strength check</div>
      <div className="mt-1.5 grid grid-cols-2 gap-3">
        <Field label="Push-ups" unit="max reps"><input type="number" inputMode="numeric" className="field num" value={f.pushups ?? ''} onChange={set('pushups')} placeholder="any style" /></Field>
        <Field label="Plank" unit="seconds"><input type="number" inputMode="numeric" className="field num" value={f.plank ?? ''} onChange={set('plank')} placeholder="optional" /></Field>
      </div>
      <div className="mt-4 eyebrow">How you feel</div>
      <div className="mt-1.5 grid grid-cols-2 gap-3">
        <Field label="Sleep" unit="hours/night"><input type="number" step="0.5" inputMode="decimal" className="field num" value={f.sleep ?? ''} onChange={set('sleep')} placeholder="avg" /></Field>
        <Field label="Energy">
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => setF((x) => ({ ...x, energy: x.energy == n ? '' : n }))}
                className={`num flex-1 rounded-lg border py-2 text-xs font-semibold ${f.energy == n ? 'border-ink bg-ink text-canvas' : 'border-line bg-canvas text-ink-soft'}`}>{n}</button>
            ))}
          </div>
        </Field>
      </div>
      <div className="mt-4"><Field label="Note"><input className="field" value={f.note ?? ''} onChange={set('note')} placeholder="e.g. period week, felt strong on squats" /></Field></div>
    </Sheet>
  );
}

function ProfileSheet({ profile, onClose, onSave }) {
  const init = cmToFtIn(profile.heightCm);
  const [p, setP] = useState({ ...profile, ft: init.ft, inch: init.inch });
  const set = (k) => (e) => setP((x) => ({ ...x, [k]: e.target.value }));
  const save = () => {
    const { ft, inch, ...rest } = p;
    onSave({ ...rest, age: Number(p.age) || profile.age, goalKg: Number(p.goalKg) || profile.goalKg, heightCm: round(ftInToCm(ft, inch), 1), programStart: mondayOf(p.programStart || profile.programStart) });
  };
  return (
    <Sheet open onClose={onClose} eyebrow="Profile" title="Your details"
      footer={<button onClick={save} className="w-full rounded-full bg-terracotta py-2.5 text-sm font-semibold text-canvas">Save details</button>}>
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2"><Field label="Name"><input className="field" value={p.name} onChange={set('name')} placeholder="optional" /></Field></div>
        <Field label="Age"><input type="number" className="field num" value={p.age} onChange={set('age')} /></Field>
        <Field label="Sex">
          <select className="field" value={p.sex} onChange={set('sex')}><option value="female">Female</option><option value="male">Male</option></select>
        </Field>
        <Field label="Height" unit="ft">
          <input type="number" className="field num" value={p.ft} onChange={set('ft')} />
        </Field>
        <Field label="Height" unit="in">
          <input type="number" className="field num" value={p.inch} onChange={set('inch')} />
        </Field>
        <Field label="Goal weight" unit="kg"><input type="number" step="0.1" className="field num" value={p.goalKg} onChange={set('goalKg')} /></Field>
        <Field label="Activity">
          <select className="field" value={p.activity} onChange={set('activity')}>
            {Object.entries(ACTIVITY).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </Field>
        <div className="col-span-2"><Field label="Workout program started" unit="week of"><input type="date" className="field num" value={p.programStart} onChange={set('programStart')} /></Field></div>
      </div>
    </Sheet>
  );
}
