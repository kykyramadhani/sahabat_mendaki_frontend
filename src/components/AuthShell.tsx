import Link from 'next/link';
import { Logo } from './ui';

export function AuthShell({ title, lead, children }: { title: string; lead: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-[calc(100dvh-64px)] lg:grid-cols-[1fr_1.1fr]">
      <div className="flex items-center justify-center px-4 py-14">
        <div className="w-full max-w-sm">
          <h1 className="display text-4xl">{title}</h1>
          <p className="mt-2 text-ink-2">{lead}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <img src="/images/trips/plawangan-sembalun.jpg" alt="" className="absolute inset-0 size-full object-cover opacity-80" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 to-transparent p-10 text-paper">
          <Logo light />
          <p className="mt-4 max-w-md text-lg">
            Pembayaran langsung ke rekening pemandu dan pemilik alat. Mereka yang memverifikasi, kamu yang memegang bukti.
          </p>
          <Link href="/about#kredit-foto" className="mt-3 inline-block text-xs text-paper/60">Foto: Plawangan Sembalun · Wikimedia Commons</Link>
        </div>
      </div>
    </div>
  );
}

// Only allow same-site relative paths, never "//evil.com".
export const safeNext = (raw: string | null) => (raw && raw.startsWith('/') && !raw.startsWith('//') ? raw : null);
