'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { isProvider, useAuth } from '@/lib/auth';
import { Skeleton } from '@/components/ui';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=${path}`);
    else if (!isProvider(user)) router.replace('/bookings');
  }, [user, loading, router, path]);

  if (!user || !isProvider(user))
    return (
      <div className="wrap py-12">
        <Skeleton className="h-64" />
      </div>
    );

  const tabs = [
    { href: '/orders', label: 'Pesanan masuk' },
    user.role === 'GUIDE' ? { href: '/guide-management', label: 'Paket trip' } : { href: '/gear-management', label: 'Katalog alat' },
    { href: '/cashflow', label: 'Keuangan' },
    { href: '/profile', label: 'Profil & rekening' },
  ];

  return (
    <>
      <div className="border-b border-line bg-paper-2/60">
        <nav className="wrap flex gap-1 overflow-x-auto py-2 text-sm" aria-label="Dasbor mitra">
          {tabs.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              aria-current={path === t.href ? 'page' : undefined}
              className={`shrink-0 rounded-full px-3.5 py-1.5 ${path === t.href ? 'bg-ink text-paper' : 'text-ink-2 hover:bg-line/60'}`}
            >
              {t.label}
            </Link>
          ))}
        </nav>
      </div>
      {children}
    </>
  );
}
