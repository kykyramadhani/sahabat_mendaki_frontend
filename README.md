# Sahabat Mendaki — Web

Marketplace kecil untuk pendakian Rinjani: pesan pemandu lokal atau sewa alat, lalu **bayar dengan transfer langsung ke rekening mitra** yang kemudian memverifikasi bukti transfernya sendiri.

Next.js 16 (App Router) · React 19 · Tailwind CSS v4 · lucide-react. API: [sahabat_mendaki_backend](https://github.com/cuikww/sahabat_mendaki_backend).

## Halaman

| Rute | Isi |
|---|---|
| `/` | Hero, trip & alat teratas, penjelasan alur bayar (`#cara-bayar`) |
| `/guides`, `/gear` | Katalog dengan pencarian, filter jalur/kategori, urutan, paginasi lewat URL |
| `/guides/[id]`, `/gear/[id]` | Detail + form pesan (tanggal, peserta/unit, varian per orang/unit) |
| `/bookings`, `/bookings/[id]` | Pesanan pendaki: instruksi transfer, kode unik, unggah bukti, unggah ulang bila ditolak |
| `/orders` | Mitra: antrean verifikasi, konfirmasi / tolak dengan alasan, tandai selesai |
| `/guide-management`, `/gear-management` | Mitra: kelola paket trip / katalog alat |
| `/cashflow` | Mitra: pendapatan terverifikasi, dana tertunda, grafik 6 bulan |
| `/profile` | Profil publik, rekening penerima (wajib untuk mitra), ganti kata sandi |

## Desain

Arah visual "papan petunjuk jalur": Archivo condensed untuk judul, IBM Plex Sans/Mono untuk isi dan angka, palet kertas–tinta–danau (Segara Anak)–bara–belerang, motif garis kontur dan tiket berlubang. Token ada di `src/app/globals.css` (`@theme`).

Aset di Figma — logo (mark & lockup, siap ekspor SVG/PNG), variabel warna dengan code syntax `var(--color-*)`, text style, ilustrasi alat, pola kontur, dan gambar OG: [Sahabat Mendaki — Brand & UI kit](https://www.figma.com/design/8WsCzfoKB5dcuIEukiTsqI).

Foto lanskap dari Wikimedia Commons; daftar kredit di `src/data/photo-credits.json` dan halaman `/about#kredit-foto`.

## Menjalankan lokal

```bash
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
npm run dev                  # http://localhost:3000
```

Butuh API berjalan (lihat README backend). Akun demo ada di halaman login (tombol isi otomatis), kata sandi `mendaki2026`.

## Deploy ke Vercel

1. Import repo ini di Vercel (preset Next.js terdeteksi otomatis).
2. Environment variable: `NEXT_PUBLIC_API_BASE_URL` = URL API di Vercel, mis. `https://sahabat-mendaki-api.vercel.app`.
3. Setelah frontend punya URL, isi `CORS_ORIGIN` di project API dengan URL tersebut lalu redeploy API.
