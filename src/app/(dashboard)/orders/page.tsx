'use client';

import { useEffect, useState } from 'react';
import { api, errorMessage } from '@/lib/api';
import { BookingRow } from '@/components/BookingRow';
import { Empty, Notice, PageHead, Skeleton } from '@/components/ui';

const FILTERS = [
  { value: 'WAITING_VERIFICATION', label: 'Perlu verifikasi' },
  { value: 'PENDING', label: 'Menunggu transfer' },
  { value: 'CONFIRMED', label: 'Terkonfirmasi' },
  { value: 'COMPLETED', label: 'Selesai' },
  { value: 'ALL', label: 'Semua' },
];

export default function OrdersPage() {
  const [filter, setFilter] = useState('WAITING_VERIFICATION');
  const [rows, setRows] = useState<any[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setRows(null);
    api
      .get('/bookings/incoming', { status: filter })
      .then((r: any[]) =>
        // "Menunggu transfer" = pending bookings that still have no proof to check.
        setRows(filter === 'PENDING' ? r.filter((b) => b.payment?.status !== 'WAITING_VERIFICATION') : r),
      )
      .catch((e) => setError(errorMessage(e)));
  }, [filter]);

  return (
    <div className="wrap py-10">
      <PageHead eyebrow="Dasbor mitra" title="Pesanan masuk" />
      <p className="-mt-4 mb-6 max-w-2xl text-ink-2">
        Pemesan mentransfer langsung ke rekeningmu. Cocokkan bukti dengan mutasi rekening, lalu konfirmasi atau tolak dengan alasan.
      </p>
      <div role="tablist" className="mb-6 flex gap-1 overflow-x-auto">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            role="tab"
            aria-selected={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm ${filter === f.value ? 'border-ink bg-card font-semibold' : 'border-transparent text-ink-2 hover:border-line'}`}
          >
            {f.label}
          </button>
        ))}
      </div>
      {error && <Notice tone="bad">{error}</Notice>}
      {!rows && !error && <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}</div>}
      {rows?.length === 0 && (
        <Empty title={filter === 'WAITING_VERIFICATION' ? 'Tidak ada bukti yang menunggu' : 'Belum ada pesanan'}>
          {filter === 'WAITING_VERIFICATION' ? 'Bukti transfer baru akan muncul di sini.' : 'Coba filter lain.'}
        </Empty>
      )}
      <div className="space-y-3">{rows?.map((b) => <BookingRow key={b.id} b={b} asProvider />)}</div>
    </div>
  );
}
