import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Check, X } from 'lucide-react';
import { round } from '../lib/calc.js';

export function PillToggle({ options, value, onChange, size = 'md', className = '' }) {
  return (
    <div className={`flex rounded-full border border-line bg-oat p-1 ${className}`} role="tablist">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={`flex-1 rounded-full px-3 transition-all duration-200 active:scale-[0.98] ${
              size === 'sm' ? 'py-1.5 text-xs' : 'py-2 text-[13px]'
            } font-semibold ${active ? 'bg-ink text-canvas shadow-soft' : 'text-ink-soft hover:text-ink'}`}
          >
            <span className={o.stack ? 'block leading-tight' : ''}>{o.label}</span>
            {o.sub && (
              <span className={`${o.stack ? 'block text-[10px] leading-tight' : 'ml-1'} num font-medium ${active ? 'text-canvas/70' : 'text-ink-faint'}`}>{o.sub}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function MacroChips({ m, compact = false }) {
  const chips = [
    { k: 'kcal', v: round(m.kcal), cls: 'bg-ink text-canvas' },
    { k: 'P', v: `${round(m.protein)}g`, cls: 'bg-terracotta-soft text-terracotta-dark' },
    { k: 'C', v: `${round(m.carbs)}g`, cls: 'bg-canvas text-ink-soft border border-line' },
    { k: 'F', v: `${round(m.fat)}g`, cls: 'bg-canvas text-ink-soft border border-line' },
  ];
  return (
    <div className="flex flex-wrap gap-1.5">
      {chips.map((c) => (
        <span key={c.k} className={`num inline-flex items-baseline gap-1 rounded-full px-2 ${compact ? 'py-0.5 text-[11px]' : 'py-1 text-xs'} font-semibold ${c.cls}`}>
          {c.k === 'kcal' ? (
            <>
              {c.v}
              <span className="font-medium opacity-70">kcal</span>
            </>
          ) : (
            <>
              <span className="font-medium opacity-70">{c.k}</span>
              {c.v}
            </>
          )}
        </span>
      ))}
    </div>
  );
}

/** Thin progress bar. tone: 'ok' | 'warn' | 'over' | 'neutral' */
export function Bar({ value, max, tone = 'neutral', className = '', markers = [] }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const color = { ok: 'bg-sage', warn: 'bg-terracotta', over: 'bg-danger', neutral: 'bg-ink' }[tone];
  return (
    <div className={`relative h-1.5 w-full overflow-hidden rounded-full bg-oat-deep ${className}`}>
      <div className={`h-full rounded-full transition-all duration-500 ease-out ${color}`} style={{ width: `${pct}%` }} />
      {markers.map((mk) => (
        <span key={mk} className="absolute top-0 h-full w-px bg-ink/30" style={{ left: `${Math.min(100, (mk / max) * 100)}%` }} />
      ))}
    </div>
  );
}

export function CheckDot({ done, size = 22 }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full border transition-all duration-200 ${
        done ? 'border-sage bg-sage text-canvas' : 'border-ink-faint/60 bg-canvas'
      }`}
      style={{ width: size, height: size }}
    >
      {done && <Check size={size * 0.62} strokeWidth={3} className="animate-pop" />}
    </span>
  );
}

export function Sheet({ open, onClose, title, eyebrow, children, footer }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-center">
      <div className="absolute inset-0 animate-fadeIn bg-ink/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="absolute bottom-0 flex max-h-[92vh] w-full max-w-[440px] animate-slideUp flex-col rounded-t-[22px] border border-line bg-canvas shadow-lift">
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-line" />
        <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-3">
          <div>
            {eyebrow && <div className="eyebrow">{eyebrow}</div>}
            <h2 className="mt-0.5 font-serif text-[22px] leading-tight text-ink">{title}</h2>
          </div>
          <button onClick={onClose} className="rounded-full border border-line p-1.5 text-ink-soft hover:text-ink" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-6">{children}</div>
        {footer && <div className="border-t border-line bg-canvas px-5 py-3 pb-safe">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

export function Portal({ children }) {
  return createPortal(children, document.body);
}

export const rupee = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
