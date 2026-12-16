'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, errorMessage } from '@/lib/api';
import { isProvider, useAuth } from '@/lib/auth';
import { BookingRow } from '@/components/BookingRow';
import { Empty, Notice, PageHead, Skeleton } from '@/components/ui';

const ACTIVE = ['PENDING', 'CONFIRMED'];

export default function MyBookingsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [rows, setRows] = useState<any[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (loading) return;
    if (!user) return router.replace('/login?next=/bookings');
    if (isProvider(user)) return router.replace('/orders');
    api.get('/bookings').then(setRows).catch((e) => setError(errorMessage(e)));
  }, [user, loading, router]);

  const active = rows?.filter((b) => ACTIVE.includes(b.status)) ?? [];
  const past = rows?.filter((b) => !ACTIVE.includes(b.status)) ?? [];
  const todo = active.filter((b) => ['AWAITING_TRANSFER', 'REJECTED'].includes(b.payment?.status)).length;

  return (
    <div className="wrap py-12">
      <PageHead eyebrow="Akun" title="Pesanan saya" />
      {error && <Notice tone="bad">{error}</Notice>}
      {!rows && !error && (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}
        </div>
      )}
      {rows && rows.length === 0 && (
        <Empty title="Belum ada pesanan">
          Mulai dari <Link href="/guides" className="link">trip berpemandu</Link> atau <Link href="/gear" className="link">sewa alat</Link>.
        </Empty>
      )}
      {todo > 0 && (
        <div className="mb-6">
          <Notice tone="wait">{todo} pesanan menunggu transfer atau unggah ulang bukti.</Notice>
        </div>
      )}
      {active.length > 0 && (
        <section className="space-y-3">
          <h2 className="eyebrow">Aktif</h2>
          {active.map((b) => <BookingRow key={b.id} b={b} />)}
        </section>
      )}
      {past.length > 0 && (
        <section className="mt-10 space-y-3">
          <h2 className="eyebrow">Riwayat</h2>
          {past.map((b) => <BookingRow key={b.id} b={b} />)}
        </section>
      )}
    </div>
  );
}
