import { useMemo, useRef, useState } from 'react';
import { fmtDate } from '../lib/health.js';

/**
 * Single-series weight trend. One hue (terracotta) for the line, a dashed ink reference line
 * for the next milestone, recessive grid, crosshair + tooltip on hover/touch.
 */
export default function WeightChart({ logs, reference }) {
  const ref = useRef(null);
  const [hover, setHover] = useState(null);
  const W = 340, H = 170, pad = { l: 34, r: 12, t: 14, b: 24 };
  const pts = useMemo(() => logs.filter((l) => l.weight > 0), [logs]);

  const geo = useMemo(() => {
    if (!pts.length) return null;
    const t = pts.map((p) => new Date(`${p.date}T00:00:00`).getTime());
    let t0 = Math.min(...t), t1 = Math.max(...t);
    if (t1 - t0 < 7 * 86400000) t1 = t0 + 7 * 86400000; // at least a week wide
    const ws = pts.map((p) => p.weight).concat(reference ? [reference.value] : []);
    const lo = Math.floor(Math.min(...ws) - 0.5), hi = Math.ceil(Math.max(...ws) + 0.5);
    const x = (ms) => pad.l + ((ms - t0) / (t1 - t0)) * (W - pad.l - pad.r);
    const y = (w) => pad.t + (1 - (w - lo) / (hi - lo)) * (H - pad.t - pad.b);
    const step = hi - lo > 8 ? 2 : 1;
    const ticks = [];
    for (let v = lo; v <= hi; v += step) ticks.push(v);
    return { x, y, t, lo, hi, ticks, t0, t1, xy: pts.map((p, i) => [x(t[i]), y(p.weight)]) };
  }, [pts, reference]);

  if (!geo) return null;
  const path = geo.xy.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)},${b.toFixed(1)}`).join(' ');

  const onMove = (e) => {
    const rect = ref.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    let best = 0;
    geo.xy.forEach(([a], i) => { if (Math.abs(a - px) < Math.abs(geo.xy[best][0] - px)) best = i; });
    setHover(best);
  };

  const h = hover != null ? pts[hover] : null;
  const hx = h ? geo.xy[hover][0] : 0;
  const hy = h ? geo.xy[hover][1] : 0;
  const prev = hover > 0 ? pts[hover - 1] : null;

  return (
    <div className="relative">
      <svg
        ref={ref}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full touch-none select-none"
        role="img"
        aria-label={`Weight trend, ${pts.length} entries, latest ${pts[pts.length - 1].weight} kg`}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHover(null)}
      >
        {geo.ticks.map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={W - pad.r} y1={geo.y(v)} y2={geo.y(v)} stroke="#DDD3C5" strokeWidth="1" />
            <text x={pad.l - 6} y={geo.y(v) + 3.5} textAnchor="end" className="num fill-ink-faint" fontSize="10">{v}</text>
          </g>
        ))}
        {[geo.t0, geo.t1].map((ms, i) => (
          <text key={i} x={geo.x(ms)} y={H - 6} textAnchor={i ? 'end' : 'start'} className="fill-ink-faint" fontSize="10">
            {fmtDate(new Date(ms).toISOString().slice(0, 10))}
          </text>
        ))}
        {reference && (
          <g>
            <line x1={pad.l} x2={W - pad.r} y1={geo.y(reference.value)} y2={geo.y(reference.value)} stroke="#1E1B18" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="4 4" />
            <text x={W - pad.r} y={geo.y(reference.value) - 5} textAnchor="end" className="num fill-ink-soft" fontSize="10" fontWeight="600">
              {reference.label} · {reference.value} kg
            </text>
          </g>
        )}
        {pts.length > 1 && <path d={path} fill="none" stroke="#B5482E" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}
        {geo.xy.map(([a, b], i) => (
          <circle key={i} cx={a} cy={b} r={i === pts.length - 1 || pts.length < 12 ? 4 : 0} fill="#B5482E" stroke="#F1EBE1" strokeWidth="2" />
        ))}
        {h && (
          <g pointerEvents="none">
            <line x1={hx} x2={hx} y1={pad.t} y2={H - pad.b} stroke="#1E1B18" strokeOpacity="0.3" strokeWidth="1" />
            <circle cx={hx} cy={hy} r="5" fill="#B5482E" stroke="#FAF7F2" strokeWidth="2" />
          </g>
        )}
      </svg>
      {h && (
        <div
          className="pointer-events-none absolute top-0 z-10 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-[11px] shadow-soft"
          style={{ left: `${Math.min(70, Math.max(0, (hx / W) * 100 - 15))}%` }}
        >
          <div className="text-ink-faint">{fmtDate(h.date, { weekday: 'short', day: 'numeric', month: 'short' })}</div>
          <div className="num font-bold text-ink">{h.weight} kg</div>
          {prev && (
            <div className="num text-ink-soft">
              {h.weight - prev.weight <= 0 ? '▼' : '▲'} {Math.abs(Math.round((h.weight - prev.weight) * 100) / 100)} kg vs previous
            </div>
          )}
        </div>
      )}
    </div>
  );
}
