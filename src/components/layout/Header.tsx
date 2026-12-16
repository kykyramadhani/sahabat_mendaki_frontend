'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useAuth, isProvider } from '@/lib/auth';
import { Avatar, Logo } from '@/components/ui';

const NAV = [
  { href: '/guides', label: 'Trip berpemandu' },
  { href: '/gear', label: 'Sewa alat' },
  { href: '/#cara-bayar', label: 'Cara bayar' },
  { href: '/about', label: 'Tentang' },
];

export default function Header() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const accountLinks = user
    ? isProvider(user)
      ? [
          { href: '/orders', label: 'Pesanan masuk' },
          { href: user.role === 'GUIDE' ? '/guide-management' : '/gear-management', label: 'Katalog saya' },
          { href: '/cashflow', label: 'Keuangan' },
        ]
      : [{ href: '/bookings', label: 'Pesanan saya' }]
    : [];

  const active = (href: string) => pathname === href || (href !== '/' && pathname.startsWith(href) && !href.includes('#'));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Utama">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`rounded-full px-3 py-1.5 text-sm ${active(n.href) ? 'bg-ink text-paper' : 'text-ink-2 hover:text-ink'}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {loading ? null : user ? (
            <>
              <Link href={accountLinks[0].href} className="text-sm font-medium text-ink-2 hover:text-ink">
                {isProvider(user) ? 'Dasbor mitra' : 'Pesanan saya'}
              </Link>
              <Link href="/profile" className="flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-3 hover:border-ink-3">
                <Avatar name={user.fullName} size={28} />
                <span className="text-sm">{user.fullName.split(' ')[0]}</span>
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium text-ink-2 hover:text-ink">Masuk</Link>
              <Link href="/signup" className="btn-dark py-2">Daftar</Link>
            </>
          )}
        </div>

        <button className="-mr-2 p-2 md:hidden" onClick={() => setOpen(!open)} aria-label={open ? 'Tutup menu' : 'Buka menu'} aria-expanded={open}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-line bg-paper md:hidden">
          <nav className="wrap flex flex-col py-3" aria-label="Menu seluler">
            {[...NAV, ...accountLinks].map((n) => (
              <Link key={n.href} href={n.href} className="py-2.5 text-[15px]">{n.label}</Link>
            ))}
            <div className="mt-2 flex gap-3 border-t border-line pt-4">
              {user ? (
                <>
                  <Link href="/profile" className="btn-ghost flex-1">Profil</Link>
                  <button onClick={logout} className="btn-ghost flex-1">Keluar</button>
                </>
              ) : (
                <>
                  <Link href="/login" className="btn-ghost flex-1">Masuk</Link>
                  <Link href="/signup" className="btn-dark flex-1">Daftar</Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
