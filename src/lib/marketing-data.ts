export const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Pilih Tema",
    description:
      "Tentukan gaya visual undangan yang paling mencerminkan kepribadian Anda dan pasangan, mulai dari klasik keemasan hingga minimalis bersih.",
  },
  {
    step: "02",
    title: "Isi Data Pernikahan",
    description:
      "Lengkapi profil mempelai, jadwal akad serta resepsi, foto galeri, kisah pertemuan, hingga rekening amplop digital secara bertahap.",
  },
  {
    step: "03",
    title: "Bagikan ke Tamu",
    description:
      "Impor daftar tamu dan kirimkan tautan personal berisi nama masing-masing undangan langsung ke WhatsApp hanya dengan satu ketukan.",
  },
] as const;

export const HIGHLIGHT_FEATURES = [
  {
    key: "game",
    title: "Mini-Game & Kuis Mempelai",
    description:
      "Seru-seruan bersama tamu lewat Kuis Kenal Mempelai dan game Tangkap Buket Bunga lengkap dengan Papan Skor langsung.",
  },
  {
    key: "palette",
    title: "10+ Pilihan Warna Cerah",
    description:
      "Bebas ganti warna undangan mulai dari Rose Blush, Dusty Blue, Terracotta, Maroon, Lilac, Emerald, hingga Klasik Emas.",
  },
  {
    key: "rsvp",
    title: "RSVP & Simpan Kalender",
    description:
      "Pantau jumlah tamu yang hadir secara akurat disertai tombol simpan pengingat acara ke Google Calendar.",
  },
  {
    key: "wishes",
    title: "Buku Ucapan & Doa",
    description:
      "Ruang hangat bagi kerabat yang hadir maupun berhalangan untuk menuliskan doa terbaik bagi perjalanan baru Anda.",
  },
  {
    key: "gift",
    title: "Amplop Digital & QR",
    description:
      "Sediakan informasi rekening bank atau dompet digital lengkap dengan tombol salin nomor dan kode QR.",
  },
  {
    key: "countdown",
    title: "Countdown & Live Stream",
    description:
      "Hitung mundur hari acara secara langsung dilengkapi info dresscode tamu dan tautan siaran langsung.",
  },
  {
    key: "music",
    title: "Musik Latar Pilihan",
    description:
      "Iringi saat tamu membuka undangan dengan alunan instrumen lembut bawaan atau unggah lagu kenangan sendiri.",
  },
  {
    key: "maps",
    title: "Navigasi Google Maps",
    description:
      "Tautan penunjuk arah langsung menuju lokasi akad dan resepsi sehingga tamu dari luar kota lebih mudah tiba.",
  },
  {
    key: "guest-link",
    title: "Tautan Personal Tamu",
    description:
      "Sapa setiap tamu secara terhormat di halaman sampul undangan tanpa batasan jumlah nama penerima.",
  },
] as const;

// Sample testimonials for UI demonstration only (CONTOH DATA TAMPILAN - bukan testimoni nyata)
export const SAMPLE_TESTIMONIALS = [
  {
    id: "sample-1",
    couple: "Rizky & Aulia",
    city: "Bandung",
    themeUsed: "Klasik Emas",
    quote:
      "Tampilannya bersih dan terasa sangat sopan saat dikirimkan ke keluarga besar maupun rekan kantor. Pengisian datanya juga runtut.",
  },
  {
    id: "sample-2",
    couple: "Dimas & Laras",
    city: "Surabaya",
    themeUsed: "Minimalis Putih",
    quote:
      "Kami menyukai tipografinya yang tenang dan tidak ramai hiasan berlebihan. Fitur impor daftar tamu menghemat banyak waktu kami.",
  },
  {
    id: "sample-3",
    couple: "Bagas & Sekar",
    city: "Yogyakarta",
    themeUsed: "Rustic Sage",
    quote:
      "Warna hijau lembutnya serasi dengan konsep resepsi kebun kami. Halaman undangannya ringan dibuka oleh orang tua dari ponsel.",
  },
] as const;

export const FAQ_ITEMS = [
  {
    id: "faq-1",
    question: "Berapa lama undangan digital bisa selesai dibuat?",
    answer:
      "Anda dapat menyusun draf undangan sendiri dalam 10 hingga 15 menit melalui panduan 8 langkah di dasbor. Setelah seluruh data siap dan pembayaran dikonfirmasi, undangan langsung aktif untuk dibagikan.",
  },
  {
    id: "faq-2",
    question: "Apakah data acara masih bisa diubah setelah undangan aktif?",
    answer:
      "Tentu bisa. Selama masa aktif paket masih berjalan, Anda bebas memperbarui jadwal jam acara, titik lokasi peta, galeri foto, maupun daftar tamu kapan saja tanpa mengubah tautan undangan.",
  },
  {
    id: "faq-3",
    question: "Bagaimana cara menuliskan nama tamu di sampul undangan?",
    answer:
      "Di menu Kelola Tamu pada dasbor, Anda dapat menambahkan nama satu per satu atau mengunggah berkas CSV. Sistem otomatis membuat tautan personal lengkap dengan pesan pengantar sopan untuk dikirim lewat WhatsApp.",
  },
  {
    id: "faq-4",
    question: "Bagaimana proses pembayaran paket undangan?",
    answer:
      "Setelah memilih paket, Anda dapat melakukan transfer bank manual dan mengirimkan konfirmasi singkat melalui tombol WhatsApp yang tersedia. Admin kami akan segera memverifikasi serta mengaktifkan masa berlaku undangan Anda.",
  },
  {
    id: "faq-5",
    question: "Apakah tersedia pilihan salam untuk pernikahan non-Muslim?",
    answer:
      "Tersedia. Anda dapat memilih format salam pembuka serta kalimat penutup Islami, Umum/Nasional, maupun Kristiani, serta tetap leluasa menyunting setiap kata sesuai tradisi keluarga.",
  },
  {
    id: "faq-6",
    question: "Apa yang terjadi jika masa aktif undangan berakhir?",
    answer:
      "Setelah melewati tanggal masa aktif sesuai paket (3, 6, atau 12 bulan), halaman publik tidak lagi ditampilkan kepada umum, namun rekap kehadiran dan doa ucapan tamu tetap dapat Anda unduh dari dasbor.",
  },
] as const;
