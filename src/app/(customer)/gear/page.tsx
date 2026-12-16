import { Suspense } from 'react';
import Catalog from '@/components/Catalog';
import { PageHead } from '@/components/ui';

export const metadata = { title: 'Sewa alat' };

export default function GearPage() {
  return (
    <div className="wrap py-12">
      <PageHead eyebrow="Sewa alat" title="Perlengkapan dari toko basecamp">
        <p className="max-w-sm text-sm text-ink-2">
          Harga per hari per unit. Ambil di toko sehari sebelum naik, kembalikan setelah turun.
        </p>
      </PageHead>
      <Suspense>
        <Catalog type="gear" />
      </Suspense>
    </div>
  );
}
