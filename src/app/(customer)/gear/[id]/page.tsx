'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { MapPin, Store } from 'lucide-react';
import { api, errorMessage } from '@/lib/api';
import { GEAR_CATEGORIES, daysBetween, rupiah, todayWita } from '@/lib/format';
import { Notice, Skeleton, Stars, Stepper } from '@/components/ui';
import {
  BookingGate, Picks, Reviews, SummaryRow, Variant, VariantPicker,
  avgRating, picksComplete, picksToItems, resizePicks,
} from '@/components/booking';

export default function GearDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [gear, setGear] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [error, setError] = useState('');

  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [qty, setQty] = useState(1);
  const [picks, setPicks] = useState<Picks>([]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    api.get(`/gear/${id}`).then(setGear).catch((e) => setError(errorMessage(e)));
    api.get(`/reviews/gear/${id}`).then(setReviews).catch(() => setReviews([]));
  }, [id]);

  const variants: Variant[] = gear?.variants ?? [];
  useEffect(() => setPicks((p) => resizePicks(p, qty, variants)), [qty, gear]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <div className="wrap py-16"><Notice tone="bad">{error}</Notice></div>;
  if (!gear)
    return (
      <div className="wrap grid gap-10 py-12 md:grid-cols-2">
        <Skeleton className="aspect-square" />
        <Skeleton className="h-64" />
      </div>
    );

  const days = start && end && end >= start ? daysBetween(start, end) : 0;
  const total = gear.rentalPricePerDay * days * qty;
  const store = gear.owner?.profile;
  const canSubmit = days > 0 && picksComplete(picks) && !submitting;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      const b = await api.post('/bookings', {
        itemType: 'gear',
        itemId: gear.id,
        startDate: start,
        endDate: end,
        quantity: qty,
        items: variants.length ? picksToItems(picks) : undefined,
        notes: notes.trim() || undefined,
      });
      router.push(`/bookings/${b.id}`);
    } catch (err) {
      setFormError(errorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="wrap py-10">
      <nav className="text-sm text-ink-3" aria-label="Breadcrumb">
        <Link href="/gear" className="hover:text-ink">Sewa alat</Link> /{' '}
        <Link href={`/gear?category=${gear.category}`} className="hover:text-ink">{GEAR_CATEGORIES[gear.category] ?? gear.category}</Link>
      </nav>

      <div className="mt-6 grid gap-12 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0">
          <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <img src={gear.images?.[0]?.url} alt="" className="aspect-square w-full rounded-[var(--radius-card)] bg-paper-2 object-cover" />
            <div>
              <p className="eyebrow">{gear.brand ?? GEAR_CATEGORIES[gear.category]}</p>
              <h1 className="display mt-2 text-4xl md:text-5xl">{gear.name}</h1>
              <div className="mt-3 flex items-center gap-3 text-sm">
                <Stars value={avgRating(reviews)} />
                <span className="text-ink-3">{reviews.length} ulasan · stok {gear.stock} unit</span>
              </div>
              <p className="mt-6 leading-relaxed text-ink-2">{gear.description}</p>
              {store && (
                <div className="mt-6 space-y-1.5 border-t border-line pt-5 text-sm">
                  <p className="flex items-center gap-2 font-medium"><Store size={15} /> {store.storeName}</p>
                  <p className="flex items-center gap-2 text-ink-3"><MapPin size={15} /> {store.storeAddress}</p>
                </div>
              )}
            </div>
          </div>

          <section className="mt-14">
            <h2 className="eyebrow mb-4">Ulasan penyewa</h2>
            <Reviews reviews={reviews} />
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <form onSubmit={submit} className="card overflow-hidden">
            <div className="space-y-5 p-6">
              <p>
                <span className="num text-2xl font-medium">{rupiah(gear.rentalPricePerDay)}</span>
                <span className="text-sm text-ink-3"> / hari / unit</span>
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="start" className="label">Ambil</label>
                  <input id="start" type="date" required min={todayWita()} value={start}
                    onChange={(e) => { setStart(e.target.value); if (end && end < e.target.value) setEnd(e.target.value); }}
                    className="input px-2.5" />
                </div>
                <div>
                  <label htmlFor="end" className="label">Kembali</label>
                  <input id="end" type="date" required min={start || todayWita()} value={end} onChange={(e) => setEnd(e.target.value)} className="input px-2.5" />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="label mb-0">Jumlah unit</span>
                <Stepper value={qty} max={gear.stock} onChange={setQty} label="Jumlah unit" />
              </div>
              <VariantPicker variants={variants} picks={picks} onChange={setPicks} label="Unit" />
              <div>
                <label htmlFor="notes" className="label">Catatan <span className="text-ink-3">(opsional)</span></label>
                <textarea id="notes" rows={2} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} className="input" placeholder="Jam ambil, warna yang diinginkan…" />
              </div>
            </div>
            <div className="perforated bg-card" />
            <div className="space-y-2 bg-paper-2/60 p-6">
              <SummaryRow k="Durasi" v={days ? `${days} hari` : '–'} />
              <SummaryRow k="Unit" v={`${qty} × ${rupiah(gear.rentalPricePerDay)}`} />
              <SummaryRow k="Total" v={days ? rupiah(total) : '–'} strong />
              {formError && <Notice tone="bad">{formError}</Notice>}
              <div className="pt-3">
                <BookingGate>
                  <button className="btn-primary w-full" disabled={!canSubmit}>
                    {submitting ? 'Membuat pesanan…' : 'Pesan & lihat cara bayar'}
                  </button>
                </BookingGate>
              </div>
              <p className="pt-1 text-xs leading-relaxed text-ink-3">Hari ambil dan hari kembali dihitung sebagai hari sewa.</p>
            </div>
          </form>
        </aside>
      </div>
    </div>
  );
}
