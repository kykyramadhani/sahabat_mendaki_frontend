import Link from 'next/link';
import { Stars } from '@/components/ui';
import { GEAR_CATEGORIES, rupiah } from '@/lib/format';

// Shapes returned by GET /search
export interface TripResult {
  id: string;
  title: string;
  location: string;
  price: number;
  duration?: number;
  maxGroupSize: number;
  images: { url: string }[];
  guide: { id: string; fullName: string; experience?: number | null; baseLocation?: string | null };
  rating: number;
  reviewCount: number;
}

export interface GearResult {
  id: string;
  name: string;
  category: string;
  rentalPricePerDay: number;
  stock: number;
  images: { url: string }[];
  owner: { storeName?: string | null; address?: string | null };
  rating: number;
  reviewCount: number;
}

export const durationLabel = (d?: number) => (!d || d <= 1 ? 'Sehari' : `${d}H${d - 1}M`);

export function TripCard({ trip }: { trip: TripResult }) {
  return (
    <Link href={`/guides/${trip.id}`} className="group flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-paper-2">
        {trip.images[0] && (
          <img
            src={trip.images[0].url}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
        <span className="num absolute left-3 top-3 rounded-full bg-paper/95 px-2.5 py-1 text-xs text-ink">
          {durationLabel(trip.duration)}
        </span>
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <h3 className="text-[17px] font-semibold leading-snug group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
          {trip.title}
        </h3>
        <Stars value={trip.rating} />
      </div>
      <p className="mt-1 text-sm text-ink-3">
        {trip.guide.fullName} · {trip.location.split(',')[0]}
      </p>
      <p className="mt-2 text-sm">
        <span className="num font-medium">{rupiah(trip.price)}</span>
        <span className="text-ink-3"> / rombongan, maks. {trip.maxGroupSize} orang</span>
      </p>
    </Link>
  );
}

export function GearCard({ item }: { item: GearResult }) {
  return (
    <Link href={`/gear/${item.id}`} className="group card flex flex-col overflow-hidden hover:border-ink-3">
      <div className="aspect-square overflow-hidden bg-paper-2">
        {item.images[0] && <img src={item.images[0].url} alt="" loading="lazy" className="size-full object-cover" />}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="eyebrow">{GEAR_CATEGORIES[item.category] ?? item.category}</p>
        <h3 className="mt-1.5 font-semibold leading-snug">{item.name}</h3>
        <p className="mt-1 text-sm text-ink-3">{item.owner.storeName ?? 'Mitra'}</p>
        <div className="mt-auto flex items-end justify-between pt-4">
          <p className="text-sm">
            <span className="num font-medium">{rupiah(item.rentalPricePerDay)}</span>
            <span className="text-ink-3">/hari</span>
          </p>
          {item.reviewCount > 0 && <Stars value={item.rating} />}
        </div>
      </div>
    </Link>
  );
}
