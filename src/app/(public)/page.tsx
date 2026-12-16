'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Search } from 'lucide-react';
import { api } from '@/lib/api';
import { TripCard, GearCard, TripResult, GearResult } from '@/components/cards';
import { Skeleton } from '@/components/ui';

export default function HomePage() {
  const [trips, setTrips] = useState<TripResult[] | null>(null);
  const [gear, setGear] = useState<GearResult[] | null>(null);

  useEffect(() => {
    api.get('/search', { type: 'service', limit: 6, sort: 'rating_desc' }).then((r) => setTrips(r.data)).catch(() => setTrips([]));
    api.get('/search', { type: 'gear', limit: 4, sort: 'rating_desc' }).then((r) => setGear(r.data)).catch(() => setGear([]));
  }, []);

  return (
    <>
      <Hero />

      <section className="bg-ink text-paper">
        <dl className="wrap grid grid-cols-2 gap-y-6 py-8 md:grid-cols-4">
          {[
            ['3.726', 'mdpl', 'Puncak Rinjani'],
            ['±2.000', 'mdpl', 'Danau Segara Anak'],
            ['3', 'basecamp', 'Sembalun · Senaru · Torean'],
            ['24', 'jam', 'Batas waktu transfer'],
          ].map(([n, unit, label]) => (
            <div key={label} className="border-l border-paper/15 pl-4">
              <dt className="sr-only">{label}</dt>
              <dd>
                <span className="display text-3xl md:text-4xl">{n}</span>
                <span className="num ml-1.5 text-xs text-paper/50">{unit}</span>
                <p className="mt-1 text-sm text-paper/60">{label}</p>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="wrap pt-20">
        <SectionHead eyebrow="01 — Trip" title="Jalan bareng orang yang hafal jalurnya" href="/guides" cta="Semua trip" />
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {trips
            ? trips.map((t) => <TripCard key={t.id} trip={t} />)
            : Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="aspect-[4/3]" />)}
        </div>
      </section>

      <PaymentFlow />

      <section className="wrap pt-20">
        <SectionHead eyebrow="03 — Alat" title="Lupa bawa sleeping bag? Sewa di basecamp" href="/gear" cta="Katalog alat" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {gear
            ? gear.map((g) => <GearCard key={g.id} item={g} />)
            : Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="aspect-[3/4]" />)}
        </div>
      </section>

      <section className="wrap pt-20">
        <div className="topo relative overflow-hidden rounded-[var(--radius-card)] bg-lake px-6 py-12 md:px-12">
          <div className="relative max-w-xl text-paper">
            <p className="eyebrow text-paper/60">Untuk mitra</p>
            <h2 className="display mt-3 text-4xl md:text-5xl">Guide atau punya toko alat di sekitar Rinjani?</h2>
            <p className="mt-4 text-paper/80">
              Pasang paket trip atau katalog sewa, terima transfer langsung ke rekeningmu, dan cek bukti bayar dari satu dasbor.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/signup?as=GUIDE" className="btn bg-paper text-ink hover:bg-card">Daftar sebagai guide</Link>
              <Link href="/signup?as=GEAR_OWNER" className="btn border border-paper/40 text-paper hover:border-paper">Daftarkan toko</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Hero() {
  const router = useRouter();
  const [tab, setTab] = useState<'guides' | 'gear'>('guides');
  const [q, setQ] = useState('');

  return (
    <section className="relative isolate overflow-hidden bg-ink">
      <img
        src="/images/trips/segara-anak-dawn.jpg"
        alt="Danau Segara Anak dilihat dari bibir kawah Sembalun saat fajar"
        className="absolute inset-0 -z-10 size-full object-cover opacity-80"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/85 via-ink/40 to-transparent" />

      <div className="wrap flex min-h-[78vh] flex-col justify-end pb-12 pt-28 text-paper md:pb-16">
        <p className="eyebrow text-paper/70">Gunung Rinjani · Lombok</p>
        <h1 className="display mt-4 max-w-3xl text-[clamp(2.8rem,7vw,5.5rem)]">
          Naik Rinjani dengan orang yang hafal jalurnya.
        </h1>
        <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-paper/85">
          Pesan guide lokal berlisensi dan sewa perlengkapan dari basecamp Sembalun, Senaru, dan Torean. Bayar transfer
          langsung ke mitra, mereka yang cek dan konfirmasi.
        </p>

        <form
          className="mt-8 w-full max-w-2xl rounded-2xl bg-paper p-2 text-ink shadow-xl shadow-ink/30"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`/${tab}${q ? `?query=${encodeURIComponent(q)}` : ''}`);
          }}
        >
          <div className="flex gap-1 p-1" role="tablist">
            {(
              [
                ['guides', 'Trip berpemandu'],
                ['gear', 'Sewa alat'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={tab === k}
                onClick={() => setTab(k)}
                className={`rounded-full px-4 py-1.5 text-sm ${tab === k ? 'bg-ink text-paper' : 'text-ink-2 hover:bg-paper-2'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="mt-1 flex items-center gap-2 rounded-xl bg-card p-1.5 pl-4">
            <Search size={18} className="shrink-0 text-ink-3" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={tab === 'guides' ? 'Sembalun, Senaru, summit, danau…' : 'Tenda, carrier, sepatu…'}
              className="min-w-0 flex-1 bg-transparent py-2 text-[15px] outline-none placeholder:text-ink-3"
              aria-label="Kata kunci"
            />
            <button className="btn-primary">Cari</button>
          </div>
        </form>

        <p className="mt-10 text-[11px] text-paper/50">
          Foto: Ridgelight / Mount Rinjani Adventures, CC BY 4.0 via Wikimedia Commons
        </p>
      </div>
    </section>
  );
}

function SectionHead({ eyebrow, title, href, cta }: { eyebrow: string; title: string; href: string; cta: string }) {
  return (
    <div className="mb-8 flex flex-col gap-3 border-t border-ink pt-5 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="display mt-2 max-w-2xl text-4xl md:text-5xl">{title}</h2>
      </div>
      <Link href={href} className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline">
        {cta} <ArrowRight size={16} />
      </Link>
    </div>
  );
}

function PaymentFlow() {
  const steps = [
    {
      t: 'Pesan',
      d: 'Pilih tanggal dan jumlah peserta. Kamu langsung dapat nomor pesanan dan rekening tujuan.',
      demo: (
        <div className="num text-xs">
          <p className="text-ink-3">No. pesanan</p>
          <p className="text-base text-ink">SM-7K2Q9D</p>
        </div>
      ),
    },
    {
      t: 'Transfer',
      d: 'Transfer ke rekening mitra sesuai nominal, termasuk 3 digit kode unik supaya mudah dicocokkan.',
      demo: (
        <p className="num text-base">
          Rp3.850.<span className="rounded bg-sulfur px-0.5 text-ink">347</span>
        </p>
      ),
    },
    {
      t: 'Unggah bukti',
      d: 'Foto atau tangkapan layar bukti transfer, plus nama pemilik rekening pengirim. Batas waktu 24 jam.',
      demo: <p className="text-xs text-ink-3">bukti-transfer.jpg · 214 KB</p>,
    },
    {
      t: 'Dicek mitra',
      d: 'Guide atau pemilik toko mencocokkan mutasi rekeningnya lalu mengonfirmasi. Kontak mitra terbuka setelah itu.',
      demo: (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-ok-soft px-2.5 py-1 text-xs font-semibold text-ok">
          <span className="size-1.5 rounded-full bg-current" /> Terkonfirmasi
        </span>
      ),
    },
  ];

  return (
    <section id="cara-bayar" className="wrap scroll-mt-20 pt-24">
      <div className="grid gap-10 border-t border-ink pt-5 lg:grid-cols-[1fr_2fr]">
        <div>
          <p className="eyebrow">02 — Cara bayar</p>
          <h2 className="display mt-2 text-4xl md:text-5xl">Transfer langsung ke mitra, tanpa perantara</h2>
          <p className="mt-4 text-ink-2">
            Uang masuk ke rekening guide atau toko yang kamu pesan, bukan ke kami. Karena itu mereka sendiri yang
            memverifikasi pembayaran. Kalau bukti tidak cocok, kamu diberi alasan dan bisa mengunggah ulang.
          </p>
        </div>
        <ol className="grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line sm:grid-cols-2">
          {steps.map((s, i) => (
            <li key={s.t} className="flex flex-col bg-card p-6">
              <span className="num text-xs text-ink-3">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-2 text-lg font-semibold">{s.t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{s.d}</p>
              <div className="mt-5 rounded-lg border border-dashed border-line px-3 py-2.5">{s.demo}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
