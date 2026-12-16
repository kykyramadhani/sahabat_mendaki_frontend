import Link from 'next/link';
import { Minus, Plus } from 'lucide-react';
import { bookingState, initials } from '@/lib/format';

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Sahabat Mendaki — beranda">
      <img src={light ? "/logo-mark-light.svg" : "/logo-mark.svg"} alt="" width={32} height={32} className="size-8" />
      <span className={`display text-[22px] leading-none ${light ? 'text-paper' : 'text-ink'}`}>
        Sahabat<span className="text-ember">·</span>Mendaki
      </span>
    </Link>
  );
}

const TONES = {
  neutral: 'bg-paper-2 text-ink-2',
  wait: 'bg-sulfur-soft text-[#7a5410]',
  info: 'bg-lake-soft text-lake',
  ok: 'bg-ok-soft text-ok',
  bad: 'bg-bad-soft text-bad',
};

export function StatusBadge({ status, payment }: { status: string; payment?: string | null }) {
  const s = bookingState(status, payment);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${TONES[s.tone]}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {s.label}
    </span>
  );
}

export function Avatar({ name, src, size = 40 }: { name?: string; src?: string | null; size?: number }) {
  if (src) return <img src={src} alt="" className="rounded-full object-cover" style={{ width: size, height: size }} />;
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-lake font-mono font-medium text-paper"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials(name)}
    </span>
  );
}

export function Stepper({
  value,
  min = 1,
  max,
  onChange,
  label,
}: {
  value: number;
  min?: number;
  max: number;
  onChange: (n: number) => void;
  label: string;
}) {
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-card" role="group" aria-label={label}>
      <button type="button" className="p-2.5 text-ink-2 disabled:opacity-30" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Kurangi">
        <Minus size={16} />
      </button>
      <span className="num w-8 text-center text-[15px]" aria-live="polite">{value}</span>
      <button type="button" className="p-2.5 text-ink-2 disabled:opacity-30" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Tambah">
        <Plus size={16} />
      </button>
    </div>
  );
}

export function PageHead({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="display text-4xl md:text-5xl">{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function Notice({ tone = 'info', children }: { tone?: keyof typeof TONES; children: React.ReactNode }) {
  return <div className={`rounded-xl px-4 py-3 text-sm ${TONES[tone]}`}>{children}</div>;
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="card topo flex flex-col items-center px-6 py-16 text-center">
      <p className="display text-2xl text-ink">{title}</p>
      <div className="mt-2 max-w-sm text-sm text-ink-3">{children}</div>
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-paper-2 ${className}`} />;
}

export function Stars({ value }: { value: number }) {
  return (
    <span className="num text-sm text-ink-2" aria-label={`Rating ${value.toFixed(1)} dari 5`}>
      <span className="text-sulfur">★</span> {value ? value.toFixed(1) : 'Baru'}
    </span>
  );
}
