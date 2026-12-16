'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Check, Copy, ImageUp, MessageCircle } from 'lucide-react';
import { api, errorMessage, uploadImage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { compressImage } from '@/lib/image';
import { dateRange, rupiah, tanggal, todayWita, waktu } from '@/lib/format';
import { Notice, Skeleton, StatusBadge } from '@/components/ui';
import { SummaryRow } from '@/components/booking';

type Booking = any;

export default function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [b, setB] = useState<Booking | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => api.get(`/bookings/${id}`).then(setB).catch((e) => setError(errorMessage(e))), [id]);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=/bookings/${id}`);
    else load();
  }, [loading, user, id, load, router]);

  if (error) return <div className="wrap py-16"><Notice tone="bad">{error}</Notice></div>;
  if (!b)
    return (
      <div className="wrap grid gap-8 py-12 lg:grid-cols-[1fr_360px]">
        <Skeleton className="h-96" />
        <Skeleton className="h-80" />
      </div>
    );

  const isProvider = b.viewerRole === 'provider';
  const p = b.payment;

  return (
    <div className="wrap py-10">
      <Link href={isProvider ? '/orders' : '/bookings'} className="text-sm text-ink-3 hover:text-ink">
        ← {isProvider ? 'Pesanan masuk' : 'Pesanan saya'}
      </Link>
      <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Pesanan <span className="num">{b.code}</span> · dibuat {waktu(b.createdAt)}</p>
          <h1 className="display mt-2 text-4xl md:text-5xl">{b.item.title}</h1>
        </div>
        <StatusBadge status={b.status} payment={p?.status} />
      </div>

      <Progress b={b} />

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-6">
          {isProvider ? <ProviderPanel b={b} onChange={setB} /> : <CustomerPanel b={b} onChange={setB} />}
        </div>
        <Ticket b={b} isProvider={isProvider} onChange={setB} />
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ progress

function Progress({ b }: { b: Booking }) {
  const p = b.payment?.status;
  const steps = ['Dipesan', 'Transfer & bukti', 'Verifikasi mitra', b.itemType === 'gear' ? 'Sewa berjalan' : 'Trip', 'Selesai'];
  const at =
    b.status === 'COMPLETED' ? 4
    : b.status === 'CONFIRMED' ? 3
    : p === 'WAITING_VERIFICATION' ? 2
    : 1;
  const stopped = ['CANCELLED', 'EXPIRED'].includes(b.status);
  return (
    <ol className="mt-8 grid grid-cols-5 gap-1.5" aria-label="Tahapan pesanan">
      {steps.map((s, i) => {
        const done = !stopped && i < at;
        const now = !stopped && i === at;
        return (
          <li key={s} aria-current={now ? 'step' : undefined}>
            <div className={`h-1.5 rounded-full ${done ? 'bg-lake' : now ? 'bg-sulfur' : 'bg-line'}`} />
            <p className={`mt-2 hidden text-xs sm:block ${now ? 'font-semibold text-ink' : 'text-ink-3'}`}>{s}</p>
          </li>
        );
      })}
    </ol>
  );
}

// ------------------------------------------------------------------ customer

function CustomerPanel({ b, onChange }: { b: Booking; onChange: (b: Booking) => void }) {
  const p = b.payment;
  if (!p) return null;

  if (p.status === 'VERIFIED') {
    const phone = b.provider?.phoneNumber?.replace(/\D/g, '');
    return (
      <section className="card p-6">
        <Notice tone="ok">Pembayaran sudah diverifikasi mitra pada {waktu(p.verifiedAt)}. Pesananmu aman.</Notice>
        <h2 className="mt-6 text-lg font-semibold">Hubungi {b.provider?.storeName ?? b.provider?.fullName}</h2>
        <p className="mt-1 text-sm text-ink-2">
          Koordinasikan titik temu, jam jemput, atau pengambilan alat langsung dengan mitra.
        </p>
        {phone && (
          <a
            className="btn-primary mt-4"
            target="_blank"
            rel="noreferrer"
            href={`https://wa.me/${phone}?text=${encodeURIComponent(`Halo, saya ${b.code} (${b.item.title}, ${dateRange(b.startDate, b.endDate)}).`)}`}
          >
            <MessageCircle size={16} /> WhatsApp {b.provider?.phoneNumber}
          </a>
        )}
      </section>
    );
  }

  if (p.status === 'WAITING_VERIFICATION') {
    return (
      <section className="card p-6">
        <Notice tone="info">
          Bukti transfer terkirim {waktu(p.submittedAt)}. {b.provider?.storeName ?? b.provider?.fullName} akan mencocokkan
          dengan mutasi rekeningnya. Kamu tidak perlu melakukan apa-apa sekarang.
        </Notice>
        <ProofSummary p={p} />
      </section>
    );
  }

  if (['EXPIRED', 'CANCELLED'].includes(p.status)) {
    return (
      <section className="card p-6">
        <Notice tone="neutral">
          {p.status === 'EXPIRED' ? 'Batas waktu transfer terlewat, pesanan otomatis kedaluwarsa.' : 'Pesanan ini dibatalkan.'} Kalau masih
          ingin berangkat, buat pesanan baru.
        </Notice>
        <Link href={b.itemType === 'gear' ? `/gear/${b.itemId}` : `/guides/${b.itemId}`} className="btn-dark mt-5">
          Pesan lagi
        </Link>
      </section>
    );
  }

  // AWAITING_TRANSFER or REJECTED
  return (
    <>
      {p.status === 'REJECTED' && (
        <Notice tone="bad">
          <strong className="font-semibold">Bukti transfer ditolak mitra.</strong> Alasan: {p.rejectionReason}
        </Notice>
      )}
      <section className="card overflow-hidden">
        <div className="flex flex-col gap-1 border-b border-line p-6 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold">1. Transfer ke rekening mitra</h2>
          <Deadline until={p.expiresAt} />
        </div>
        <dl className="grid gap-px bg-line sm:grid-cols-2">
          <Field label="Bank tujuan" value={p.destBankName} />
          <Field label="Atas nama" value={p.destAccountHolder} />
          <Field label="Nomor rekening" value={p.destAccountNumber} copy={p.destAccountNumber} mono />
          <Field label="Berita / keterangan" value={b.code} copy={b.code} mono />
        </dl>
        <div className="bg-ink p-6 text-paper">
          <p className="eyebrow text-paper/50">Nominal transfer — harus persis</p>
          <div className="mt-2 flex flex-wrap items-center gap-4">
            <AmountWithCode amount={p.transferAmount} code={p.uniqueCode} />
            <CopyButton text={String(Math.round(p.transferAmount))} dark />
          </div>
          <p className="mt-3 text-sm text-paper/60">
            {rupiah(p.amount)} + kode unik <span className="num text-sulfur">{p.uniqueCode}</span>. Kode unik membantu mitra menemukan
            transfermu di mutasi rekening.
          </p>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="text-lg font-semibold">2. Unggah bukti transfer</h2>
        <ProofForm b={b} onDone={onChange} />
      </section>
    </>
  );
}

function AmountWithCode({ amount, code }: { amount: number; code: number }) {
  const s = rupiah(amount);
  const tail = String(code).padStart(3, '0');
  const head = s.endsWith(tail) ? s.slice(0, -3) : s;
  return (
    <p className="num text-3xl md:text-4xl">
      {head}
      {s.endsWith(tail) && <span className="rounded bg-sulfur px-1 text-ink">{tail}</span>}
    </p>
  );
}

function ProofForm({ b, onDone }: { b: Booking; onDone: (b: Booking) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [bank, setBank] = useState('');
  const [name, setName] = useState('');
  const [date, setDate] = useState(todayWita());
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return setErr('Pilih foto bukti transfer.');
    setErr('');
    setBusy(true);
    try {
      const proofUrl = await uploadImage(await compressImage(file), 'proofs');
      onDone(await api.post(`/bookings/${b.id}/payment/proof`, { proofUrl, senderBankName: bank, senderAccountName: name, transferDate: date }));
    } catch (x) {
      setErr(errorMessage(x));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-5 grid gap-5 md:grid-cols-[200px_1fr]">
      <label className="group relative flex aspect-[3/4] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-line bg-paper text-center text-sm text-ink-3 hover:border-lake focus-within:border-lake">
        {preview ? (
          <img src={preview} alt="Pratinjau bukti transfer" className="absolute inset-0 size-full object-cover" />
        ) : (
          <>
            <ImageUp size={26} className="mb-2" />
            Pilih foto / screenshot
            <span className="mt-1 text-xs">JPG, PNG, WEBP</span>
          </>
        )}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            setFile(f);
            setPreview(URL.createObjectURL(f));
          }}
        />
      </label>
      <div className="space-y-4">
        <div>
          <label htmlFor="bank" className="label">Bank / e-wallet pengirim</label>
          <input id="bank" list="banks" required maxLength={60} value={bank} onChange={(e) => setBank(e.target.value)} className="input" placeholder="Contoh: BCA" />
          <datalist id="banks">
            {['BCA', 'BRI', 'BNI', 'Mandiri', 'BSI', 'BTN', 'CIMB Niaga', 'Permata', 'Bank NTB Syariah', 'Jago', 'SeaBank', 'DANA', 'GoPay', 'OVO'].map((x) => (
              <option key={x} value={x} />
            ))}
          </datalist>
        </div>
        <div>
          <label htmlFor="sender" className="label">Nama pemilik rekening pengirim</label>
          <input id="sender" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="Sesuai yang tertera di bukti" />
        </div>
        <div>
          <label htmlFor="tdate" className="label">Tanggal transfer</label>
          <input id="tdate" type="date" required max={todayWita()} value={date} onChange={(e) => setDate(e.target.value)} className="input" />
        </div>
        {err && <Notice tone="bad">{err}</Notice>}
        <button className="btn-primary w-full sm:w-auto" disabled={busy}>
          {busy ? 'Mengunggah…' : 'Kirim bukti ke mitra'}
        </button>
      </div>
    </form>
  );
}

// ------------------------------------------------------------------ provider

function ProviderPanel({ b, onChange }: { b: Booking; onChange: (b: Booking) => void }) {
  const p = b.payment;
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const act = async (path: string, body?: unknown, confirmText?: string) => {
    if (confirmText && !confirm(confirmText)) return;
    setBusy(true);
    setErr('');
    try {
      onChange({ ...(await api.post(`/bookings/${b.id}${path}`, body)) });
      setRejecting(false);
    } catch (x) {
      setErr(errorMessage(x));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <section className="card p-6">
        <h2 className="eyebrow mb-3">Pemesan</h2>
        <p className="text-lg font-semibold">{b.customer?.fullName}</p>
        <p className="mt-1 text-sm text-ink-2">
          {b.customer?.phoneNumber && <a className="link" href={`https://wa.me/${b.customer.phoneNumber.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">{b.customer.phoneNumber}</a>}
          {b.customer?.phoneNumber && ' · '}
          {b.customer?.email}
        </p>
      </section>

      {p?.status === 'WAITING_VERIFICATION' && (
        <section className="card overflow-hidden">
          <div className="border-b border-line p-6">
            <h2 className="text-lg font-semibold">Cek bukti transfer</h2>
            <p className="mt-1 text-sm text-ink-2">
              Cocokkan dengan mutasi rekening {p.destBankName} {p.destAccountNumber}. Nominal yang seharusnya masuk:
            </p>
            <div className="mt-3"><AmountWithCode amount={p.transferAmount} code={p.uniqueCode} /></div>
          </div>
          <div className="grid gap-6 p-6 md:grid-cols-[220px_1fr]">
            <a href={p.proofUrl} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl border border-line bg-paper-2" title="Buka ukuran penuh">
              <img src={p.proofUrl} alt="Bukti transfer dari pemesan" className="aspect-[3/4] w-full object-contain" />
            </a>
            <div>
              <dl className="space-y-3 text-sm">
                <SummaryRow k="Pengirim" v={p.senderAccountName} />
                <SummaryRow k="Bank pengirim" v={p.senderBankName} />
                <SummaryRow k="Tanggal transfer" v={tanggal(p.transferredAt)} />
                <SummaryRow k="Dikirim" v={waktu(p.submittedAt)} />
              </dl>
              {err && <div className="mt-4"><Notice tone="bad">{err}</Notice></div>}
              {rejecting ? (
                <form className="mt-5 space-y-3" onSubmit={(e) => { e.preventDefault(); act('/payment/reject', { reason }); }}>
                  <label htmlFor="reason" className="label">Alasan penolakan (dilihat pemesan)</label>
                  <textarea id="reason" required maxLength={300} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} className="input"
                    placeholder="Contoh: nominal belum termasuk kode unik, kurang Rp347." />
                  <div className="flex gap-2">
                    <button className="btn-danger" disabled={busy}>Tolak bukti</button>
                    <button type="button" className="btn-ghost" onClick={() => setRejecting(false)}>Batal</button>
                  </div>
                </form>
              ) : (
                <div className="mt-6 flex flex-wrap gap-2">
                  <button className="btn-primary" disabled={busy}
                    onClick={() => act('/payment/verify', undefined, `Dana ${rupiah(p.transferAmount)} sudah masuk ke rekeningmu?`)}>
                    <Check size={16} /> Dana sudah masuk, konfirmasi
                  </button>
                  <button className="btn-ghost" onClick={() => setRejecting(true)}>Tidak cocok</button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {p?.status === 'AWAITING_TRANSFER' && (
        <Notice tone="wait">Menunggu pemesan transfer dan mengunggah bukti. Batas waktu {waktu(p.expiresAt)}.</Notice>
      )}
      {p?.status === 'REJECTED' && (
        <Notice tone="bad">Kamu menolak bukti sebelumnya: “{p.rejectionReason}”. Menunggu pemesan mengunggah ulang sebelum {waktu(p.expiresAt)}.</Notice>
      )}

      {b.status === 'CONFIRMED' && (
        <section className="card p-6">
          <Notice tone="ok">Pembayaran terverifikasi {waktu(p?.verifiedAt)}.</Notice>
          <p className="mt-4 text-sm text-ink-2">
            Setelah {b.itemType === 'gear' ? 'alat dikembalikan' : 'trip selesai'}, tandai pesanan sebagai selesai supaya tercatat di laporan.
          </p>
          {err && <div className="mt-3"><Notice tone="bad">{err}</Notice></div>}
          <button className="btn-dark mt-4" disabled={busy} onClick={() => act('/complete', undefined, 'Tandai pesanan ini selesai?')}>
            Tandai selesai
          </button>
        </section>
      )}
      {['COMPLETED', 'CANCELLED', 'EXPIRED'].includes(b.status) && p?.proofUrl && (
        <section className="card p-6">
          <h2 className="eyebrow mb-2">Arsip pembayaran</h2>
          <ProofSummary p={p} />
        </section>
      )}
    </>
  );
}

// ------------------------------------------------------------------- shared

function Ticket({ b, isProvider, onChange }: { b: Booking; isProvider: boolean; onChange: (b: Booking) => void }) {
  const d = b.bookingDetails ?? {};
  const lines: { index: number; selectedVariants: { variantName: string; selectedOption: string }[] }[] = d.participants ?? d.units ?? [];
  const [busy, setBusy] = useState(false);

  const cancel = async () => {
    if (!confirm('Batalkan pesanan ini?')) return;
    setBusy(true);
    try {
      onChange(await api.post(`/bookings/${b.id}/cancel`));
    } catch (x) {
      alert(errorMessage(x));
    } finally {
      setBusy(false);
    }
  };

  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <div className="card overflow-hidden">
        {b.item.image && <img src={b.item.image} alt="" className={`aspect-[16/9] w-full bg-paper-2 ${b.item.image.endsWith(".svg") ? "object-contain" : "object-cover"}`} />}
        <div className="space-y-2.5 p-5">
          <SummaryRow k="Tanggal" v={dateRange(b.startDate, b.endDate)} />
          <SummaryRow k="Durasi" v={`${d.durationDays ?? 1} hari`} />
          {b.itemType === 'service' ? (
            <SummaryRow k="Peserta" v={`${b.numberOfPeople} orang`} />
          ) : (
            <SummaryRow k="Unit" v={`${b.quantity} × ${rupiah(d.pricePerDay)}`} />
          )}
          {!isProvider && b.provider && <SummaryRow k="Mitra" v={b.provider.storeName ?? b.provider.fullName} />}
          {lines.length > 0 && (
            <ul className="rounded-lg bg-paper-2/70 p-3 text-xs text-ink-2">
              {lines.map((l) => (
                <li key={l.index} className="flex justify-between">
                  <span>{b.itemType === 'gear' ? 'Unit' : 'Peserta'} {l.index}</span>
                  <span className="num">{l.selectedVariants.map((v) => `${v.variantName} ${v.selectedOption}`).join(" · ")}</span>
                </li>
              ))}
            </ul>
          )}
          {b.notes && <p className="rounded-lg bg-paper-2/70 p-3 text-xs text-ink-2">“{b.notes}”</p>}
        </div>
        <div className="perforated bg-card" />
        <div className="space-y-2 bg-paper-2/60 p-5">
          <SummaryRow k="Subtotal" v={rupiah(b.totalAmount)} />
          {b.payment && <SummaryRow k="Kode unik" v={`+${b.payment.uniqueCode}`} />}
          <SummaryRow k="Total transfer" v={rupiah(b.payment?.transferAmount ?? b.totalAmount)} strong />
        </div>
      </div>
      {b.status === 'PENDING' && b.payment?.status !== 'WAITING_VERIFICATION' && (
        <button onClick={cancel} disabled={busy} className="mt-3 w-full text-center text-sm text-ink-3 hover:text-bad">
          Batalkan pesanan
        </button>
      )}
    </aside>
  );
}

function ProofSummary({ p }: { p: any }) {
  return (
    <div className="mt-5 flex gap-4">
      {p.proofUrl && (
        <a href={p.proofUrl} target="_blank" rel="noreferrer" className="shrink-0">
          <img src={p.proofUrl} alt="Bukti transfer" className="h-28 w-20 rounded-lg border border-line object-cover" />
        </a>
      )}
      <dl className="flex-1 space-y-1.5 text-sm">
        <SummaryRow k="Pengirim" v={p.senderAccountName ?? '-'} />
        <SummaryRow k="Bank" v={p.senderBankName ?? '-'} />
        <SummaryRow k="Nominal" v={rupiah(p.transferAmount)} />
      </dl>
    </div>
  );
}

function Field({ label, value, copy, mono }: { label: string; value: string; copy?: string; mono?: boolean }) {
  return (
    <div className="bg-card px-6 py-4">
      <dt className="eyebrow">{label}</dt>
      <dd className="mt-1 flex items-center justify-between gap-3">
        <span className={`${mono ? 'num' : ''} text-lg`}>{value}</span>
        {copy && <CopyButton text={copy} />}
      </dd>
    </div>
  );
}

function CopyButton({ text, dark }: { text: string; dark?: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); })}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${dark ? 'bg-paper/10 text-paper hover:bg-paper/20' : 'bg-paper-2 text-ink-2 hover:bg-line'}`}
    >
      {done ? <Check size={13} /> : <Copy size={13} />} {done ? 'Tersalin' : 'Salin'}
    </button>
  );
}

function Deadline({ until }: { until: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);
  const ms = new Date(until).getTime() - now;
  if (ms <= 0) return <span className="text-sm text-bad">Batas waktu habis</span>;
  const h = Math.floor(ms / 3600e3);
  const m = Math.floor((ms % 3600e3) / 60e3);
  return (
    <span className="text-sm text-ink-2">
      Sisa <span className="num font-medium text-ember">{h > 48 ? `${Math.floor(h / 24)} hari` : `${h}j ${m}m`}</span> · sampai {waktu(until)}
    </span>
  );
}
