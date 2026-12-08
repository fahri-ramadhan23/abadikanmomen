# Abadikan Momen

Platform SaaS pembuatan dan pengelolaan undangan pernikahan digital untuk pasangan calon pengantin di Indonesia (`abadikanmomen.id`).

## Fitur Utama

### Halaman Publik
- Landing page terstruktur (hero dengan ilustrasi tampilan ponsel, alur 3 langkah, galeri tema, fitur, paket harga, contoh testimoni, FAQ, CTA, dan tombol WhatsApp melayang).
- Katalog tema (`/tema`), informasi paket dan pembayaran (`/harga`), pertanyaan umum (`/faq`), serta halaman pratinjau interaktif per tema (`/demo/[theme]`).
- Halaman undangan pernikahan publik (`/[slug]`) dengan sampul penerima personal (`?to=Nama+Tamu`), musik latar dengan kendali bisukan, hitung mundur acara, integrasi Google Maps, galeri foto dengan lightbox, linimasa perjalanan cinta, amplop digital dengan salin nomor rekening dan kode QR, form RSVP, buku ucapan, serta metadata SEO/Open Graph dinamis.
- Proteksi status undangan: hanya undangan berstatus `AKTIF` (dan belum melewati `expiresAt`) yang tayang ke publik tanpa penanda pratinjau; undangan non-aktif otomatis menggunakan atribut `noindex`.

### Dasbor Pelanggan (`/dashboard`)
- Pembuatan dan penyuntingan undangan bertahap 8 langkah dengan penyimpanan draf otomatis (auto-save).
- Unggah foto profil mempelai, galeri (dengan pengurutan drag-and-drop dan batas kuota sesuai paket), kode QR amplop digital (otomatis dikompresi dan dikonversi ke WebP), serta unggah musik latar MP3 ringan.
- Pemeriksaan ketersediaan tautan (`slug`) secara real-time dan pilihan format salam pembuka/penutup (Islami, Umum, Kristiani).
- Manajemen daftar tamu (`/dashboard/undangan/[id]/tamu`): tambah manual, impor CSV, tautan personal `?to=`, template pesan pengantar WhatsApp yang dapat disunting, serta penanda status pengiriman.
- Rekap konfirmasi kehadiran (RSVP) dan buku ucapan (`/dashboard/undangan/[id]/rsvp`) lengkap dengan fitur ekspor CSV.
- Riwayat pesanan aktivasi (`/dashboard/pesanan`) dan pengaturan profil serta kata sandi (`/dashboard/akun`).

### Panel Admin (`/admin`)
- Ringkasan statistik pengguna, undangan, pesanan, total pendapatan, serta grafik batang pendapatan 6 bulan terakhir.
- Manajemen pengguna (`/admin/user`): pencarian, rincian undangan, aktivasi/penonaktifan akses masuk, dan reset kata sandi.
- Manajemen pesanan manual (`/admin/pesanan`): filter status dan aksi **Tandai Lunas** yang otomatis mengaktifkan undangan serta menghitung masa berlaku sesuai durasi paket.
- Manajemen paket harga (`/admin/paket`), katalog tema (`/admin/tema`), serta pengaturan nama brand, nomor WhatsApp, dan rekening pembayaran.

## Tech Stack

- **Framework**: Next.js 15 (App Router) + TypeScript (`strict: true`)
- **Styling & UI**: Tailwind CSS, komponen berbasis Radix UI / pola shadcn/ui, Framer Motion, Lucide Icons
- **Font**: Cormorant Garamond (heading) & Inter (body) melalui `next/font/google`
- **Database & ORM**: PostgreSQL (kompatibel dengan Neon dan Supabase) + Prisma ORM v6
- **Autentikasi**: Auth.js v5 (`next-auth@beta`) Credentials Provider + `bcryptjs` + proteksi role middleware (`USER`, `ADMIN`)
- **Validasi**: `zod` + `react-hook-form`
- **Pemrosesan Media**: `sharp` (kompresi dan konversi WebP) + Cloudinary SDK

## Struktur Folder

```text
abadikanmomen/
├── prisma/
│   ├── schema.prisma        # Skema basis data PostgreSQL, relasi, dan indeks
│   └── seed.ts              # Data awal: akun admin, 3 paket, 3 tema, 1 undangan demo
├── public/
│   ├── audio/               # Musik latar bawaan
│   └── images/              # Ilustrasi pratinjau tema dan aset demo
├── scripts/
│   └── self-check.ts        # Pengujian mandiri validasi, sanitasi, CSV, dan tema
├── src/
│   ├── app/
│   │   ├── (auth)/          # /login dan /register
│   │   ├── (marketing)/     # /, /tema, /harga, /faq
│   │   ├── [slug]/          # Halaman undangan pernikahan publik
│   │   ├── admin/           # Panel administrasi (/admin/*)
│   │   ├── api/             # Route handlers (Auth.js, upload media, cek slug)
│   │   ├── dashboard/       # Dasbor pelanggan & builder undangan (/dashboard/*)
│   │   └── demo/[theme]/    # Halaman demo per tema
│   ├── components/
│   │   ├── admin/           # Komponen antarmuka panel admin
│   │   ├── auth/            # Formulir login dan registrasi
│   │   ├── dashboard/       # Builder 8 langkah, manajemen tamu, rekap RSVP
│   │   ├── marketing/       # Navbar, footer, kartu tema/paket, tombol WhatsApp
│   │   └── ui/              # Sistem desain (Button, Input, Card, Modal, Toast, Stepper, dll.)
│   ├── lib/                 # Konstanta, utilitas, sanitasi, rate limiter, parser CSV, skema Zod
│   ├── server/
│   │   ├── actions/         # Server Actions dengan validasi Zod & cek kepemilikan
│   │   ├── queries/         # Pengambilan data katalog publik
│   │   ├── auth.config.ts   # Konfigurasi sesi JWT & guard middleware
│   │   ├── auth.ts          # Konfigurasi Credentials provider & helper role
│   │   └── db.ts            # Instans singleton PrismaClient
│   ├── themes/
│   │   ├── klasik-emas/     # Tema Klasik Emas
│   │   ├── minimalis-putih/ # Tema Minimalis Putih
│   │   ├── rustic-sage/     # Tema Rustic Sage
│   │   ├── shared/          # Modul audio, countdown, lightbox, amplop, RSVP
│   │   ├── index.ts         # Registri komponen tema
│   │   └── types.ts         # Kontrak tipe data tampilan undangan
│   └── middleware.ts        # Proteksi akses /dashboard dan /admin
└── .env.example
```

## Instalasi Lokal

1. Pastikan Node.js versi 20 atau lebih baru serta basis data PostgreSQL (lokal, Neon, atau Supabase) telah tersedia.
2. Pasang seluruh dependensi proyek:

```bash
npm install
```

3. Salin berkas `.env.example` menjadi `.env` lalu lengkapi nilainya:

```bash
cp .env.example .env
```

## Variabel Environment

| Variabel | Keterangan |
| --- | --- |
| `DATABASE_URL` | Connection string PostgreSQL (Neon atau Supabase). |
| `AUTH_SECRET` | Kunci rahasia sesi Auth.js minimal 32 karakter acak (`npx auth secret`). |
| `ADMIN_EMAIL` | Alamat email akun admin awal saat menjalankan seed. |
| `ADMIN_PASSWORD` | Kata sandi akun admin awal saat menjalankan seed. |
| `CLOUDINARY_CLOUD_NAME` | Nama cloud Cloudinary untuk penyimpanan foto WebP dan audio MP3. |
| `CLOUDINARY_API_KEY` | API key akun Cloudinary. |
| `CLOUDINARY_API_SECRET` | API secret akun Cloudinary. |
| `NEXT_PUBLIC_WA_NUMBER` | Nomor WhatsApp tujuan pemesanan dalam format kode negara (contoh: `6282244064855`). |
| `NEXT_PUBLIC_SITE_URL` | URL domain utama aplikasi (contoh: `https://abadikanmomen.id` atau `http://localhost:3000`). |

## Migrasi dan Seed Database

Jalankan migrasi skema Prisma ke basis data PostgreSQL Anda, lalu jalankan skrip seed untuk mengisi akun admin, 3 paket awal, 3 tema, pengaturan situs, dan 1 undangan demo aktif (`/aras-dan-nadia`):

```bash
npm run db:migrate
npm run db:seed
```

Jalankan server pengembangan lokal:

```bash
npm run dev
```

Pemeriksaan kualitas kode dan pengujian mandiri:

```bash
npm test
npm run lint
npm run build
```

## Cara Menambah Tema Baru

Sistem tema dirancang modular agar penambahan desain baru tidak mengubah logika bisnis utama:

1. Buat direktori baru di `src/themes/<slug-tema-baru>/index.tsx` yang mengekspor komponen React berparameter `ThemeComponentProps` (`src/themes/types.ts`). Anda dapat memanfaatkan komponen interaktif bersama di `src/themes/shared/` (countdown, audio toggle, lightbox, kartu amplop, dan form RSVP/ucapan).
2. Daftarkan komponen tersebut ke objek `THEME_COMPONENTS` di dalam `src/themes/index.ts`.
3. Siapkan gambar pratinjau katalog (misalnya di `public/images/themes/<slug-tema-baru>.svg` atau `.webp`).
4. Tambahkan entri tema ke `DEFAULT_THEMES` pada `src/lib/constants.ts`, lalu jalankan `npm run db:seed` (atau kelola visibilitas dan urutan tampilnya melalui menu `/admin/tema`).

## Deploy ke Vercel

1. Hubungkan repositori GitHub `abadikanmomen` ke proyek baru di dasbor Vercel.
2. Masukkan seluruh variabel dari `.env.example` ke menu **Settings > Environment Variables** di Vercel (gunakan `NEXT_PUBLIC_SITE_URL` sesuai domain produksi, misalnya `https://abadikanmomen.id`, serta pastikan kredensial `CLOUDINARY_*` terisi agar unggahan gambar WebP dan MP3 tersimpan secara persisten).
3. Pastikan skema basis data produksi sudah dimigrasikan dan di-seed satu kali dari terminal lokal menggunakan `DATABASE_URL` produksi:

```bash
npx prisma migrate deploy
npm run db:seed
```

4. Jalankan deploy di Vercel. Skrip `build` (`prisma generate && next build`) akan otomatis membuat Prisma Client dan mengompilasi aplikasi untuk produksi.
