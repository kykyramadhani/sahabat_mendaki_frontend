import Link from 'next/link';
import credits from '@/data/photo-credits.json';

export const metadata = { title: 'Tentang' };

const TEAM = [
  { name: 'I Nengah Dwi Putra Witarsana', role: 'Project manager' },
  { name: 'M. Rizki Assamsuli', role: 'Back-end developer' },
  { name: 'Ida Ayu Varapanna Putra', role: 'Front-end developer' },
  { name: 'Rizky Insania Ramadhani', role: 'Marketing & business development' },
  { name: 'Putu Indah Puspita Dewi', role: 'Customer relation & content' },
];

const DECISIONS = [
  {
    k: 'Uang langsung ke mitra',
    v: 'Pemesan transfer ke rekening pemandu atau rental, bukan ke rekening platform. Tidak ada dana yang ditahan pihak ketiga, dan mitra kecil tidak perlu akun payment gateway.',
  },
  {
    k: 'Kode unik 3 digit',
    v: 'Setiap tagihan ditambah kode 101–999 supaya mitra bisa mencocokkan mutasi rekening tanpa menebak transfer mana milik siapa.',
  },
  {
    k: 'Yang menerima uang, yang memverifikasi',
    v: 'Hanya pemilik rekening yang bisa melihat mutasinya, jadi verifikasi ada di tangan mitra. Bukti yang ditolak wajib diberi alasan dan bisa diunggah ulang.',
  },
  {
    k: 'Kontak dibuka setelah lunas',
    v: 'Nomor WhatsApp mitra baru tampil setelah pembayaran diverifikasi, supaya transaksi tidak pindah ke luar platform sebelum tercatat.',
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="topo border-b border-line">
        <div className="wrap grid gap-10 py-16 md:grid-cols-[1.2fr_1fr] md:py-24">
          <div>
            <p className="eyebrow">Tentang proyek</p>
            <h1 className="display mt-3 text-5xl md:text-7xl">Pasar kecil untuk pendakian Rinjani.</h1>
          </div>
          <p className="self-end text-lg text-ink-2">
            Sahabat Mendaki mempertemukan pendaki dengan pemandu lokal dan rental alat di sekitar Sembalun, Senaru, dan Torean. Dibuat sebagai proyek mata
            kuliah E-Business, lalu didesain ulang untuk portofolio.
          </p>
        </div>
      </section>

      <section className="wrap py-16">
        <h2 className="eyebrow">Keputusan desain pembayaran</h2>
        <dl className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2">
          {DECISIONS.map((d, i) => (
            <div key={d.k} className="bg-card p-6">
              <dt className="flex items-baseline gap-3 font-semibold">
                <span className="num text-sm text-ember">0{i + 1}</span>
                {d.k}
              </dt>
              <dd className="mt-2 text-ink-2">{d.v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm text-ink-3">
          Lihat alurnya di <Link href="/#cara-bayar" className="link">Cara bayar</Link>. Semua data di situs ini adalah data demo.
        </p>
      </section>

      <section className="border-y border-line bg-paper-2/50">
        <div className="wrap py-16">
          <h2 className="eyebrow">Tim</h2>
          <ul className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM.map((m) => (
              <li key={m.name} className="border-t border-ink pt-3">
                <p className="font-semibold">{m.name}</p>
                <p className="text-sm text-ink-3">{m.role}</p>
              </li>
            ))}
          </ul>
          <p className="mt-10 text-sm text-ink-3">
            Dibangun dengan Next.js, NestJS, PostgreSQL (Supabase), dan TypeORM. Tipografi: Archivo dan IBM Plex.
          </p>
        </div>
      </section>

      <section id="kredit-foto" className="wrap scroll-mt-24 py-16">
        <h2 className="eyebrow">Kredit foto</h2>
        <p className="mt-2 max-w-2xl text-sm text-ink-3">Foto lanskap berasal dari Wikimedia Commons dan dipakai sesuai lisensinya. Ilustrasi alat dibuat untuk proyek ini.</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {credits.map((c) => (
            <li key={c.file} className="flex gap-3 text-xs">
              <img src={c.file} alt="" loading="lazy" className="size-14 shrink-0 rounded-md object-cover" />
              <div className="min-w-0">
                <a href={c.source} target="_blank" rel="noreferrer" className="link line-clamp-2">{c.title}</a>
                <p className="mt-0.5 text-ink-3">{c.author} · {c.license}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
