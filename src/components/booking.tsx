'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { Avatar, Stars } from '@/components/ui';
import { tanggal } from '@/lib/format';

export type Variant = { name: string; options: string[] };
export type Picks = Record<string, string>[];

// Keeps one variant selection per unit/participant, resized to `count`.
export function resizePicks(picks: Picks, count: number, variants: Variant[]): Picks {
  const blank = Object.fromEntries(variants.map((v) => [v.name, '']));
  return Array.from({ length: count }, (_, i) => picks[i] ?? { ...blank });
}

export const picksComplete = (picks: Picks) => picks.every((p) => Object.values(p).every(Boolean));

export const picksToItems = (picks: Picks) =>
  picks.map((p) => ({ selectedVariants: Object.entries(p).map(([variantName, selectedOption]) => ({ variantName, selectedOption })) }));

export function VariantPicker({ variants, picks, onChange, label }: { variants: Variant[]; picks: Picks; onChange: (p: Picks) => void; label: string }) {
  if (!variants.length) return null;
  return (
    <fieldset className="space-y-2">
      <legend className="label">Pilihan per {label.toLowerCase()}</legend>
      {picks.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="num w-20 shrink-0 text-xs text-ink-3">{label} {i + 1}</span>
          {variants.map((v) => (
            <select
              key={v.name}
              value={p[v.name] ?? ''}
              onChange={(e) => onChange(picks.map((x, j) => (j === i ? { ...x, [v.name]: e.target.value } : x)))}
              className="input py-2 text-sm"
              aria-label={`${v.name} untuk ${label.toLowerCase()} ${i + 1}`}
            >
              <option value="">{v.name}…</option>
              {v.options.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          ))}
        </div>
      ))}
    </fieldset>
  );
}

// Swaps the submit button for the right prompt when the visitor can't book.
export function BookingGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const path = usePathname();
  if (loading) return null;
  if (!user)
    return (
      <Link href={`/login?next=${encodeURIComponent(path)}`} className="btn-dark w-full">
        Masuk untuk memesan
      </Link>
    );
  if (user.role !== 'CUSTOMER')
    return <p className="rounded-lg bg-paper-2 p-3 text-sm text-ink-2">Akun mitra tidak bisa memesan. Masuk dengan akun pendaki.</p>;
  return <>{children}</>;
}

export function SummaryRow({ k, v, strong }: { k: string; v: React.ReactNode; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${strong ? 'text-base font-semibold' : 'text-sm text-ink-2'}`}>
      <span>{k}</span>
      <span className="num text-right">{v}</span>
    </div>
  );
}

export function Reviews({ reviews }: { reviews: { id: string; rating: number; comment: string; createdAt: string; reviewer: { fullName: string } }[] }) {
  if (!reviews.length) return <p className="text-sm text-ink-3">Belum ada ulasan.</p>;
  return (
    <ul className="divide-y divide-line">
      {reviews.map((r) => (
        <li key={r.id} className="py-5 first:pt-0">
          <div className="flex items-center gap-3">
            <Avatar name={r.reviewer.fullName} size={32} />
            <div>
              <p className="text-sm font-medium">{r.reviewer.fullName}</p>
              <p className="text-xs text-ink-3">{tanggal(r.createdAt, { month: 'long', year: 'numeric' })}</p>
            </div>
            <span className="ml-auto"><Stars value={r.rating} /></span>
          </div>
          {r.comment && <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{r.comment}</p>}
        </li>
      ))}
    </ul>
  );
}

export const avgRating = (reviews: { rating: number }[]) =>
  reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
