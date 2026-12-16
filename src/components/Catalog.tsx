'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { api, errorMessage } from '@/lib/api';
import { GEAR_CATEGORIES } from '@/lib/format';
import { GearCard, GearResult, TripCard, TripResult } from '@/components/cards';
import { Empty, Notice, Skeleton } from '@/components/ui';

const PAGE = 12;
const SORTS = [
  ['', 'Terbaru'],
  ['rating_desc', 'Rating tertinggi'],
  ['price_asc', 'Harga terendah'],
  ['price_desc', 'Harga tertinggi'],
];
const BASES = ['Sembalun', 'Senaru', 'Torean'];

// Shared list page for /guides (services) and /gear, driven by URL params.
export default function Catalog({ type }: { type: 'service' | 'gear' }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const query = params.get('query') ?? '';
  const sort = params.get('sort') ?? '';
  const facet = params.get(type === 'gear' ? 'category' : 'location') ?? '';
  const page = Number(params.get('page') ?? 1);

  const [draft, setDraft] = useState(query);
  const [data, setData] = useState<{ items: any[]; totalPages: number } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => setDraft(query), [query]);

  useEffect(() => {
    setData(null);
    setError('');
    api
      .get('/search', {
        type,
        query,
        sort,
        page,
        limit: PAGE,
        [type === 'gear' ? 'category' : 'location']: facet,
      })
      .then((r) => setData({ items: r.data, totalPages: r.pagination.totalPages }))
      .catch((e) => setError(errorMessage(e)));
  }, [type, query, sort, facet, page]);

  const go = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params);
    Object.entries({ page: '', ...patch }).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    router.push(`${pathname}?${next}`, { scroll: false });
  };

  const facets: [string, string][] =
    type === 'gear' ? Object.entries(GEAR_CATEGORIES).filter(([k]) => k !== 'other') : BASES.map((b) => [b, b]);

  return (
    <>
      <div className="flex flex-col gap-3 md:flex-row">
        <form
          className="flex flex-1 items-center gap-2 rounded-full border border-line bg-card pl-4"
          onSubmit={(e) => {
            e.preventDefault();
            go({ query: draft.trim() });
          }}
        >
          <Search size={17} className="text-ink-3" />
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={type === 'gear' ? 'Cari tenda, carrier, sepatu…' : 'Cari jalur, puncak, danau…'}
            className="min-w-0 flex-1 bg-transparent py-2.5 outline-none placeholder:text-ink-3"
            aria-label="Kata kunci"
          />
          <button className="btn-dark m-1 py-2">Cari</button>
        </form>
        <select value={sort} onChange={(e) => go({ sort: e.target.value })} className="input w-auto rounded-full" aria-label="Urutkan">
          {SORTS.map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={type === 'gear' ? 'Kategori' : 'Basecamp'}>
        {[['', 'Semua'] as [string, string], ...facets].map(([v, l]) => (
          <button
            key={v}
            onClick={() => go({ [type === 'gear' ? 'category' : 'location']: v })}
            aria-pressed={facet === v}
            className={`rounded-full border px-3.5 py-1.5 text-sm ${facet === v ? 'border-ink bg-ink text-paper' : 'border-line bg-card text-ink-2 hover:border-ink-3'}`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="mt-10">
        {error ? (
          <Notice tone="bad">{error}</Notice>
        ) : !data ? (
          <div className={`grid gap-6 ${type === 'gear' ? 'grid-cols-2 md:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
            {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className={type === 'gear' ? 'aspect-[3/4]' : 'aspect-[4/3]'} />)}
          </div>
        ) : data.items.length === 0 ? (
          <Empty title="Tidak ada yang cocok">Coba kata kunci lain atau hapus filter.</Empty>
        ) : type === 'gear' ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {data.items.map((g: GearResult) => <GearCard key={g.id} item={g} />)}
          </div>
        ) : (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((t: TripResult) => <TripCard key={t.id} trip={t} />)}
          </div>
        )}

        {data && data.totalPages > 1 && (
          <nav className="mt-12 flex items-center justify-center gap-3" aria-label="Halaman">
            <button className="btn-ghost" disabled={page <= 1} onClick={() => go({ page: String(page - 1) })}>Sebelumnya</button>
            <span className="num text-sm text-ink-3">{page} / {data.totalPages}</span>
            <button className="btn-ghost" disabled={page >= data.totalPages} onClick={() => go({ page: String(page + 1) })}>Berikutnya</button>
          </nav>
        )}
      </div>
    </>
  );
}
