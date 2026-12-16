import Link from 'next/link';
import { dateRange, rupiah, waktu } from '@/lib/format';
import { StatusBadge } from './ui';

export function BookingRow({ b, asProvider }: { b: any; asProvider?: boolean }) {
  const who = asProvider ? b.customer?.fullName : b.provider?.storeName ?? b.provider?.fullName;
  return (
    <Link
      href={`/bookings/${b.id}`}
      className="card grid grid-cols-[64px_1fr] gap-4 p-3 transition hover:border-ink-3 sm:grid-cols-[88px_1fr_auto] sm:items-center"
    >
      <div className="size-16 overflow-hidden rounded-lg bg-paper-2 sm:size-[88px]">
        {b.item?.image && <img src={b.item.image} alt="" className="size-full object-cover" />}
      </div>
      <div className="min-w-0">
        <p className="eyebrow">
          <span className="num">{b.code}</span> · {b.itemType === 'gear' ? 'Sewa alat' : 'Trip'}
        </p>
        <p className="mt-1 truncate font-semibold">{b.item?.title}</p>
        <p className="mt-0.5 text-sm text-ink-3">
          {dateRange(b.startDate, b.endDate)}
          {who && <> · {who}</>}
        </p>
      </div>
      <div className="col-span-2 flex items-center justify-between gap-3 border-t border-line pt-3 sm:col-span-1 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
        <StatusBadge status={b.status} payment={b.payment?.status} />
        <div className="text-right">
          <p className="num text-sm">{rupiah(b.payment?.transferAmount ?? b.totalAmount)}</p>
          {asProvider && b.payment?.submittedAt && b.payment.status === 'WAITING_VERIFICATION' && (
            <p className="text-xs text-ink-3">bukti {waktu(b.payment.submittedAt)}</p>
          )}
        </div>
      </div>
    </Link>
  );
}
