'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, errorMessage } from '@/lib/api';
import { rupiah, tanggal } from '@/lib/format';
import { Notice, PageHead, Skeleton, StatusBadge } from '@/components/ui';

const MONTH = new Intl.DateTimeFormat('id-ID', { month: 'short', timeZone: 'UTC' });
const short = (n: number) => (n >= 1e6 ? `${(n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt` : n >= 1e3 ? `${Math.round(n / 1e3)} rb` : String(n));

export default function CashflowPage() {
  const [d, setD] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/bookings/cashflow').then(setD).catch((e) => setError(errorMessage(e)));
  }, []);

  if (error) return <div className="wrap py-10"><Notice tone="bad">{error}</Notice></div>;

  const max = Math.max(1, ...(d?.monthly ?? []).map((m: any) => m.revenue));

  return (
    <div className="wrap py-10">
      <PageHead eyebrow="Dasbor mitra" title="Keuangan" />
      <p className="-mt-4 mb-8 max-w-2xl text-sm text-ink-3">
        Pendapatan dihitung dari pesanan yang pembayarannya sudah kamu verifikasi. Kode unik tidak dihitung sebagai pendapatan.
      </p>

      {!d ? (
        <Skeleton className="h-80" />
      ) : (
        <>
          <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            <Stat k="Pendapatan terverifikasi" v={rupiah(d.totalRevenue)} strong />
            <Stat k="Menunggu verifikasimu" v={rupiah(d.awaitingVerification)} hint={d.awaitingVerification > 0 ? <Link href="/orders" className="link">Cek bukti →</Link> : null} />
            <Stat k="Belum ditransfer" v={rupiah(d.awaitingTransfer)} />
            <Stat k="Pesanan selesai" v={`${d.completedBookings} / ${d.totalBookings}`} />
          </dl>

          <section className="card mt-8 p-6">
            <h2 className="eyebrow">Pendapatan 6 bulan terakhir</h2>
            <div className="mt-6 grid h-56 grid-cols-6 items-end gap-3 border-b border-line" role="img"
              aria-label={d.monthly.map((m: any) => `${m.month}: ${rupiah(m.revenue)}`).join(', ')}>
              {d.monthly.map((m: any) => (
                <div key={m.month} className="flex h-full flex-col items-center justify-end gap-1.5">
                  <span className="num text-xs text-ink-2">{m.revenue ? short(m.revenue) : ''}</span>
                  <div className="w-full max-w-14 rounded-t-md bg-lake" style={{ height: `${(m.revenue / max) * 82}%`, minHeight: m.revenue ? 4 : 0 }} />
                </div>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-6 gap-3 text-center text-xs text-ink-3">
              {d.monthly.map((m: any) => <span key={m.month}>{MONTH.format(new Date(`${m.month}-01`))}</span>)}
            </div>
          </section>

          <section className="mt-8">
            <h2 className="eyebrow mb-3">Transaksi terakhir</h2>
            <div className="card overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="text-left text-xs text-ink-3">
                  <tr className="border-b border-line">
                    <th className="px-4 py-3 font-medium">Kode</th>
                    <th className="px-4 py-3 font-medium">Tanggal</th>
                    <th className="px-4 py-3 font-medium">Pemesan</th>
                    <th className="px-4 py-3 font-medium">Item</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Nilai</th>
                  </tr>
                </thead>
                <tbody>
                  {d.recentTransactions.map((t: any) => (
                    <tr key={t.id} className="border-b border-line last:border-0 hover:bg-paper-2/50">
                      <td className="px-4 py-3"><Link href={`/bookings/${t.id}`} className="num link">{t.code}</Link></td>
                      <td className="px-4 py-3 text-ink-2">{tanggal(t.date)}</td>
                      <td className="px-4 py-3">{t.customerName}</td>
                      <td className="max-w-56 truncate px-4 py-3 text-ink-2">{t.itemName}</td>
                      <td className="px-4 py-3"><StatusBadge status={t.status} payment={t.paymentStatus} /></td>
                      <td className="num px-4 py-3 text-right">{rupiah(t.amount)}</td>
                    </tr>
                  ))}
                  {d.recentTransactions.length === 0 && (
                    <tr><td colSpan={6} className="px-4 py-10 text-center text-ink-3">Belum ada transaksi.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function Stat({ k, v, strong, hint }: { k: string; v: string; strong?: boolean; hint?: React.ReactNode }) {
  return (
    <div className={`p-5 ${strong ? 'bg-ink text-paper' : 'bg-card'}`}>
      <dt className={`text-xs ${strong ? 'text-paper/60' : 'text-ink-3'}`}>{k}</dt>
      <dd className="num mt-2 text-2xl">{v}</dd>
      {hint && <dd className="mt-1 text-xs">{hint}</dd>}
    </div>
  );
}
