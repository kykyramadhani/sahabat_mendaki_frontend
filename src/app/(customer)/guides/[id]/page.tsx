'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { BadgeCheck, CalendarDays, MapPin, Users } from 'lucide-react';
import { api, errorMessage } from '@/lib/api';
import { addDays, rupiah, tanggal, todayWita } from '@/lib/format';
import { durationLabel } from '@/components/cards';
import { Avatar, Notice, Skeleton, Stars, Stepper } from '@/components/ui';
import {
  BookingGate, Picks, Reviews, SummaryRow, Variant, VariantPicker,
  avgRating, picksComplete, picksToItems, resizePicks,
} from '@/components/booking';

export default function TripDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [trip, setTrip] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [error, setError] = useState('');

  const [start, setStart] = useState('');
  const [people, setPeople] = useState(1);
  const [picks, setPicks] = useState<Picks>([]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    api.get(`/services/${id}`).then(setTrip).catch((e) => setError(errorMessage(e)));
    api.get(`/reviews/service/${id}`).then(setReviews).catch(() => setReviews([]));
  }, [id]);

  const variants: Variant[] = trip?.variants ?? [];
  useEffect(() => setPicks((p) => resizePicks(p, people, variants)), [people, trip]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <div className="wrap py-16"><Notice tone="bad">{error}</Notice></div>;
  if (!trip)
    return (
      <div className="wrap space-y-6 py-12">
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="aspect-[21/9]" />
      </div>
    );

  const days = Math.max(1, trip.duration ?? 1);
  const end = start ? addDays(start, days - 1) : '';
  const guide = trip.guide;
  const images: { url: string }[] = trip.images ?? [];
  const canSubmit = start && picksComplete(picks) && !submitting;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      const b = await api.post('/bookings', {
        itemType: 'service',
        itemId: trip.id,
        startDate: start,
        numberOfPeople: people,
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
        <Link href="/guides" className="hover:text-ink">Trip berpemandu</Link> / <span>{trip.location.split(',')[0]}</span>
      </nav>
      <h1 className="display mt-3 max-w-4xl text-4xl md:text-6xl">{trip.title}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-2">
        <span className="inline-flex items-center gap-1.5"><MapPin size={15} />{trip.location}</span>
        <span className="inline-flex items-center gap-1.5"><CalendarDays size={15} />{durationLabel(trip.duration)}</span>
        <span className="inline-flex items-center gap-1.5"><Users size={15} />Maks. {trip.maxGroupSize} orang</span>
        <Stars value={avgRating(reviews)} /> <span className="-ml-3 text-ink-3">({reviews.length} ulasan)</span>
      </div>

      <div className={`mt-8 grid gap-2 ${images.length > 1 ? 'md:grid-cols-[2fr_1fr]' : ''}`}>
        {images[0] && <img src={images[0].url} alt={trip.title} className="aspect-[16/10] size-full rounded-[var(--radius-card)] object-cover" />}
        {images.length > 1 && (
          <div className="hidden grid-rows-2 gap-2 md:grid">
            {images.slice(1, 3).map((im) => (
              <img key={im.url} src={im.url} alt="" className="size-full min-h-0 rounded-[var(--radius-card)] object-cover" />
            ))}
          </div>
        )}
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-12">
          <section>
            <h2 className="eyebrow mb-4">Tentang trip</h2>
            <p className="whitespace-pre-line text-[16px] leading-relaxed text-ink-2">{trip.description}</p>
          </section>

          {guide && (
            <section className="card p-6">
              <h2 className="eyebrow mb-4">Guide kamu</h2>
              <div className="flex items-start gap-4">
                <Avatar name={guide.fullName} src={guide.profilePicture} size={56} />
                <div>
                  <p className="text-lg font-semibold">{guide.fullName}</p>
                  <p className="text-sm text-ink-3">
                    {[guide.profile?.baseLocation, guide.profile?.experience && `${guide.profile.experience} tahun memandu`].filter(Boolean).join(' · ')}
                  </p>
                </div>
              </div>
              {guide.profile?.bio && <p className="mt-4 leading-relaxed text-ink-2">{guide.profile.bio}</p>}
              {!!guide.profile?.certifications?.length && (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {guide.profile.certifications.map((c: string) => (
                    <li key={c} className="inline-flex items-center gap-1.5 rounded-full bg-lake-soft px-3 py-1 text-xs font-medium text-lake">
                      <BadgeCheck size={14} /> {c}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <section>
            <h2 className="eyebrow mb-4">Ulasan pendaki</h2>
            <Reviews reviews={reviews} />
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <form onSubmit={submit} className="card overflow-hidden">
            <div className="space-y-5 p-6">
              <p>
                <span className="num text-2xl font-medium">{rupiah(trip.price)}</span>
                <span className="text-sm text-ink-3"> / rombongan</span>
              </p>
              <div>
                <label htmlFor="start" className="label">Tanggal berangkat</label>
                <input id="start" type="date" required min={todayWita()} value={start} onChange={(e) => setStart(e.target.value)} className="input" />
                {end && days > 1 && <p className="mt-1.5 text-xs text-ink-3">Selesai {tanggal(end, { weekday: 'long', day: 'numeric', month: 'long' })}</p>}
              </div>
              <div className="flex items-center justify-between">
                <span className="label mb-0">Jumlah peserta</span>
                <Stepper value={people} max={trip.maxGroupSize} onChange={setPeople} label="Jumlah peserta" />
              </div>
              <VariantPicker variants={variants} picks={picks} onChange={setPicks} label="Peserta" />
              <div>
                <label htmlFor="notes" className="label">Catatan untuk guide <span className="text-ink-3">(opsional)</span></label>
                <textarea id="notes" rows={2} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} className="input" placeholder="Alergi, pengalaman mendaki, jam jemput…" />
              </div>
            </div>
            <div className="perforated bg-card" />
            <div className="space-y-2 bg-paper-2/60 p-6">
              <SummaryRow k="Paket" v={durationLabel(trip.duration)} />
              <SummaryRow k="Peserta" v={`${people} orang`} />
              <SummaryRow k="Total" v={rupiah(trip.price)} strong />
              {formError && <Notice tone="bad">{formError}</Notice>}
              <div className="pt-3">
                <BookingGate>
                  <button className="btn-primary w-full" disabled={!canSubmit}>
                    {submitting ? 'Membuat pesanan…' : 'Pesan & lihat cara bayar'}
                  </button>
                </BookingGate>
              </div>
              <p className="pt-1 text-xs leading-relaxed text-ink-3">
                Belum ada pembayaran di langkah ini. Setelah memesan kamu punya 24 jam untuk transfer ke rekening guide.
              </p>
            </div>
          </form>
        </aside>
      </div>
    </div>
  );
}
