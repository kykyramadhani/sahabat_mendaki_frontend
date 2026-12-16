import { Suspense } from 'react';
import Catalog from '@/components/Catalog';
import { PageHead } from '@/components/ui';

export const metadata = { title: 'Trip berpemandu' };

export default function GuidesPage() {
  return (
    <div className="wrap py-12">
      <PageHead eyebrow="Trip berpemandu" title="Pilih jalur, kenali guide-nya">
        <p className="max-w-sm text-sm text-ink-2">
          Harga per rombongan, sudah termasuk porter, tenda, makan, dan tiket masuk taman nasional kecuali disebut lain.
        </p>
      </PageHead>
      <Suspense>
        <Catalog type="service" />
      </Suspense>
    </div>
  );
}
