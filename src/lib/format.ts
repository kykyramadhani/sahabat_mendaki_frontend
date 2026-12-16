export const rupiah = (n: number | string | null | undefined) =>
  'Rp' + Math.round(Number(n ?? 0)).toLocaleString('id-ID');

// Calendar dates (YYYY-MM-DD) are rendered as-is, never shifted by timezone.
export function tanggal(d?: string | null, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!d) return '-';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(`${d}T00:00:00Z`) : new Date(d);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('id-ID', { ...opts, timeZone: /^\d{4}-\d{2}-\d{2}$/.test(d) ? 'UTC' : 'Asia/Makassar' });
}

export function waktu(d?: string | null) {
  if (!d) return '-';
  return new Date(d).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Makassar',
  }) + ' WITA';
}

export function dateRange(start: string, end: string) {
  return start === end ? tanggal(start) : `${tanggal(start, { day: 'numeric', month: 'short' })} – ${tanggal(end)}`;
}

// Today in Lombok (WITA) as YYYY-MM-DD, for <input type="date" min>.
export const todayWita = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);

export function addDays(date: string, n: number) {
  return new Date(Date.parse(`${date}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
}

export function daysBetween(start: string, end: string) {
  return Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 864e5) + 1;
}

export const initials = (name?: string) =>
  (name ?? '?')
    .replace(/^(Hj?\.|I)\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

export const GEAR_CATEGORIES: Record<string, string> = {
  tent: 'Tenda',
  backpack: 'Tas & carrier',
  sleeping_bag: 'Tidur',
  footwear: 'Sepatu',
  clothing: 'Pakaian',
  cooking: 'Masak',
  pole: 'Trekking pole',
  lighting: 'Penerangan',
  other: 'Lainnya',
};

type Tone = 'neutral' | 'wait' | 'ok' | 'bad' | 'info';

// One label per (booking status, payment status) pair as the customer/provider sees it.
export function bookingState(status: string, payment?: string | null): { label: string; tone: Tone } {
  if (status === 'PENDING') {
    if (payment === 'WAITING_VERIFICATION') return { label: 'Menunggu verifikasi', tone: 'info' };
    if (payment === 'REJECTED') return { label: 'Bukti ditolak', tone: 'bad' };
    return { label: 'Menunggu transfer', tone: 'wait' };
  }
  return (
    {
      CONFIRMED: { label: 'Terkonfirmasi', tone: 'ok' as Tone },
      COMPLETED: { label: 'Selesai', tone: 'neutral' as Tone },
      CANCELLED: { label: 'Dibatalkan', tone: 'neutral' as Tone },
      EXPIRED: { label: 'Kedaluwarsa', tone: 'neutral' as Tone },
    }[status] ?? { label: status, tone: 'neutral' as Tone }
  );
}
