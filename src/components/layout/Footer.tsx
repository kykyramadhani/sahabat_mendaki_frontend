import Link from 'next/link';
import { Logo } from '@/components/ui';

export default function Footer() {
  return (
    <footer className="mt-24 bg-ink text-paper/70">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            Marketplace guide lokal dan penyewaan alat mendaki untuk Gunung Rinjani dan bukit-bukit di sekitarnya.
          </p>
          <p className="num mt-6 text-xs text-paper/40">8°24′51″S 116°27′27″E · 3.726 mdpl</p>
        </div>
        <FooterCol title="Jelajah" links={[['/guides', 'Trip berpemandu'], ['/gear', 'Sewa alat'], ['/#cara-bayar', 'Cara bayar']]} />
        <FooterCol title="Mitra" links={[['/signup?as=GUIDE', 'Daftar sebagai guide'], ['/signup?as=GEAR_OWNER', 'Daftarkan toko alat'], ['/login', 'Masuk dasbor mitra']]} />
        <FooterCol title="Proyek" links={[['/about', 'Tentang & tim'], ['/about#kredit-foto', 'Kredit foto']]} />
      </div>
      <div className="border-t border-paper/10">
        <p className="wrap py-5 text-xs text-paper/40">
          Proyek mata kuliah E-Bisnis. Data guide, toko, dan transaksi di situs ini adalah data demo.
        </p>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="eyebrow mb-4 text-paper/40">{title}</p>
      <ul className="space-y-2.5 text-sm">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="hover:text-paper">{label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
