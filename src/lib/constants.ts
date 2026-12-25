export const SITE_NAME = "Abadikan Momen";
export const SITE_DOMAIN = "abadikanmomen.id";
export const SITE_TAGLINE =
  "Abadikan hari bahagiamu, bagikan dengan sepenuh hati.";

export const DEFAULT_WA_NUMBER =
  process.env.NEXT_PUBLIC_WA_NUMBER || "6282244064855";
export const DEFAULT_WA_DISPLAY = "0822-4406-4855";
export const DEFAULT_PAYMENT_ACCOUNTS =
  "SeaBank 901944928020 a.n. Moh Fahri Ramadhan";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://abadikanmomen.id";

export function normalizeWaPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith("8")) {
    return `62${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(
  message: string,
  phone: string = DEFAULT_WA_NUMBER
): string {
  const normalized = normalizeWaPhone(phone || DEFAULT_WA_NUMBER);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export const SALUTATION_PRESETS = {
  ISLAMI: {
    label: "Islami",
    greeting: "Assalamu’alaikum Warahmatullahi Wabarakatuh",
    quote:
      "“Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.”",
    quoteSource: "QS. Ar-Rum: 21",
    openings: [
      "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu di hari bahagia kami.",
      "Maha Suci Allah yang telah mempertemukan dua hati dalam ikatan suci. Dengan penuh rasa syukur, kami bermaksud menyelenggarakan akad dan resepsi pernikahan putra-putri kami.",
    ],
    closings: [
      "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir serta memberikan doa restu bagi langkah awal keluarga kecil kami. Wassalamu’alaikum Warahmatullahi Wabarakatuh.",
      "Atas kehadiran dan untaian doa tulus dari Bapak/Ibu/Saudara/i, kami beserta keluarga besar menyampaikan terima kasih yang sedalam-dalamnya.",
    ],
  },
  UMUM: {
    label: "Umum / Nasional",
    greeting: "Salam Sejahtera bagi Kita Semua",
    quote:
      "“Cinta sejati bukanlah tentang menjadi sempurna, melainkan tentang dua insan yang belajar berjalan beriringan, saling menjaga, dan menua dalam keteduhan yang sama.”",
    quoteSource: "Untaian Janji Pernikahan",
    openings: [
      "Dengan penuh sukacita dan kerendahan hati, kami mengundang Bapak/Ibu/Saudara/i untuk berbagi kebahagiaan pada perayaan pernikahan kami.",
      "Berawal dari pertemuan sederhana hingga janji sehidup semati, kami mengundang kehadiran Bapak/Ibu/Saudara/i untuk menyaksikan hari istimewa kami.",
    ],
    closings: [
      "Kehadiran serta doa hangat Bapak/Ibu/Saudara/i menjadi pelengkap kebahagiaan di hari bersejarah kami. Terima kasih atas segala perhatian dan restu yang diberikan.",
      "Kami sangat menantikan kehadiran Bapak/Ibu/Saudara/i untuk merayakan momen penuh makna ini bersama keluarga besar kami.",
    ],
  },
  KRISTIANI: {
    label: "Kristiani",
    greeting: "Salam Kasih dalam Tuhan",
    quote:
      "“Demikianlah mereka bukan lagi dua, melainkan satu. Karena itu, apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.”",
    quoteSource: "Matius 19:6",
    openings: [
      "Oleh kasih karunia dan penyertaan Tuhan yang mempertemukan kami, dengan penuh sukacita kami mengundang Bapak/Ibu/Saudara/i hadir dalam pemberkatan dan resepsi pernikahan kami.",
      "Tuhan membuat segala sesuatu indah pada waktunya. Dengan hati yang bersyukur, kami memohon kehadiran serta dukungan doa Bapak/Ibu/Saudara/i pada hari pernikahan kami.",
    ],
    closings: [
      "Kiranya sukacita dan damai sejahtera senantiasa menyertai kita semua. Atas kehadiran serta doa restu Bapak/Ibu/Saudara/i, kami mengucapkan terima kasih. Tuhan memberkati.",
      "Doa dan kehadiran Bapak/Ibu/Saudara/i merupakan berkat yang sangat berarti bagi perjalanan rumah tangga kami ke depan.",
    ],
  },
} as const;

export const BUILT_IN_MUSIC = [
  {
    id: "embun-pagi",
    title: "Embun Pagi — Denting Piano Lembut",
    url: "/audio/embun-pagi.wav",
  },
  {
    id: "senja-temaram",
    title: "Senja Temaram — Harmoni Akustik Hangat",
    url: "/audio/senja-temaram.wav",
  },
  {
    id: "janji-suci",
    title: "Janji Suci — Melodi Klasik Romantis",
    url: "/audio/janji-suci.wav",
  },
] as const;

export interface SeedPackageItem {
  slug: string;
  name: string;
  description: string;
  price: number;
  durationMonths: number;
  maxPhotos: number;
  features: string[];
  hasMusic: boolean;
  hasWishes: boolean;
  hasDigitalGift: boolean;
  hasLoveStory: boolean;
  removeWatermark: boolean;
  customSlug: boolean;
  allThemes: boolean;
  isPopular: boolean;
  sortOrder: number;
}

export const DEFAULT_PACKAGES: SeedPackageItem[] = [
  {
    slug: "basic",
    name: "Basic",
    description: "Pilihan hemat dan rapi untuk berbagi kabar bahagia dengan keluarga serta sahabat.",
    price: 49000,
    durationMonths: 3,
    maxPhotos: 6,
    features: [
      "1 tema pilihan & 10 palet warna",
      "Masa aktif 3 bulan",
      "Galeri hingga 6 foto",
      "Konfirmasi kehadiran (RSVP) & Kalender",
      "Hitung mundur hari acara",
      "Integrasi lokasi Google Maps",
      "Link personal tamu tanpa batas",
    ],
    hasMusic: false,
    hasWishes: false,
    hasDigitalGift: false,
    hasLoveStory: false,
    removeWatermark: false,
    customSlug: false,
    allThemes: false,
    isPopular: false,
    sortOrder: 1,
  },
  {
    slug: "premium",
    name: "Premium",
    description: "Fitur paling lengkap dan favorit calon pengantin untuk kesan hangat yang tak terlupakan.",
    price: 99000,
    durationMonths: 6,
    maxPhotos: 12,
    features: [
      "Masa aktif 6 bulan & 10 palet warna",
      "Galeri hingga 12 foto",
      "Mini-game Kuis & Tangkap Bunga + Skor",
      "Musik latar, Buku ucapan & Live Stream",
      "Amplop digital & kode QR",
      "Kisah perjalanan cinta (Love Story)",
      "Tanpa watermark pratinjau/footer",
    ],
    hasMusic: true,
    hasWishes: true,
    hasDigitalGift: true,
    hasLoveStory: true,
    removeWatermark: true,
    customSlug: false,
    allThemes: false,
    isPopular: true,
    sortOrder: 2,
  },
  {
    slug: "exclusive",
    name: "Exclusive",
    description: "Keleluasaan penuh dengan masa aktif panjang, bebas pilih seluruh tema, dan pendampingan prioritas.",
    price: 149000,
    durationMonths: 12,
    maxPhotos: 20,
    features: [
      "Masa aktif 12 bulan penuh",
      "Galeri hingga 20 foto",
      "Seluruh fitur paket Premium",
      "Tautan (slug) nama kustom",
      "Bebas akses semua koleksi tema",
      "Prioritas bantuan via WhatsApp",
    ],
    hasMusic: true,
    hasWishes: true,
    hasDigitalGift: true,
    hasLoveStory: true,
    removeWatermark: true,
    customSlug: true,
    allThemes: true,
    isPopular: false,
    sortOrder: 3,
  },
];

export type KnownThemeSlug =
  | "klasik-emas"
  | "rona-blush"
  | "biru-samudra"
  | "terracotta-senja"
  | "rustic-sage"
  | "minimalis-putih"
  | "jawa-keraton"
  | "maroon-mahkota"
  | "kubah-zamrud"
  | "lilac-impian"
  | "malam-keemasan"
  | "taman-sakura"
  | "minang-songket"
  | "sunda-melati"
  | "bali-pura"
  | "monokrom-majalah";

export type ThemeCategory =
  | "Adat Nusantara"
  | "Romantis & Pastel"
  | "Modern & Editorial"
  | "Natural & Islami";

export const THEME_CATEGORIES: Record<KnownThemeSlug, ThemeCategory> = {
  "klasik-emas": "Adat Nusantara",
  "jawa-keraton": "Adat Nusantara",
  "maroon-mahkota": "Adat Nusantara",
  "minang-songket": "Adat Nusantara",
  "sunda-melati": "Adat Nusantara",
  "bali-pura": "Adat Nusantara",
  "rona-blush": "Romantis & Pastel",
  "lilac-impian": "Romantis & Pastel",
  "taman-sakura": "Romantis & Pastel",
  "biru-samudra": "Modern & Editorial",
  "malam-keemasan": "Modern & Editorial",
  "minimalis-putih": "Modern & Editorial",
  "monokrom-majalah": "Modern & Editorial",
  "terracotta-senja": "Natural & Islami",
  "rustic-sage": "Natural & Islami",
  "kubah-zamrud": "Natural & Islami",
};

export interface SeedThemeItem {
  slug: KnownThemeSlug;
  name: string;
  description: string;
  previewImage: string;
  accentColor: string;
  isPremium: boolean;
  sortOrder: number;
}

export const DEFAULT_THEMES: SeedThemeItem[] = [
  {
    slug: "klasik-emas",
    name: "Klasik Emas",
    description:
      "Nuansa gading hangat berpadu aksen garis keemasan dan tipografi serif klasik yang anggun.",
    previewImage: "/images/themes/klasik-emas.svg",
    accentColor: "#B8935A",
    isPremium: false,
    sortOrder: 1,
  },
  {
    slug: "rona-blush",
    name: "Rona Blush",
    description:
      "Rona merah muda lembut dan dusty rose romantis dengan bingkai lengkung manis yang hangat.",
    previewImage: "/images/themes/rona-blush.svg",
    accentColor: "#C95B78",
    isPremium: false,
    sortOrder: 2,
  },
  {
    slug: "biru-samudra",
    name: "Biru Samudra",
    description:
      "Palet dusty blue cerah dan biru royal bersih untuk resepsi modern yang sejuk serta berkelas.",
    previewImage: "/images/themes/biru-samudra.svg",
    accentColor: "#3B73A8",
    isPremium: false,
    sortOrder: 3,
  },
  {
    slug: "jawa-keraton",
    name: "Jawa Keraton",
    description:
      "Inspirasi sogan batik Jawa dan keemasan keraton dengan siluet gunungan yang khidmat serta berwibawa.",
    previewImage: "/images/themes/jawa-keraton.svg",
    accentColor: "#9C6B30",
    isPremium: true,
    sortOrder: 4,
  },
  {
    slug: "sunda-melati",
    name: "Sunda Melati",
    description:
      "Ronce melati putih gading dan hijau daun Priangan yang sejuk, santun, serta menenangkan hati.",
    previewImage: "/images/themes/sunda-melati.svg",
    accentColor: "#5F7D61",
    isPremium: false,
    sortOrder: 5,
  },
  {
    slug: "minang-songket",
    name: "Minang Songket",
    description:
      "Merah sirih Sumatera berpadu motif tenun songket emas dan siluet gonjong yang megah.",
    previewImage: "/images/themes/minang-songket.svg",
    accentColor: "#7C1820",
    isPremium: true,
    sortOrder: 6,
  },
  {
    slug: "bali-pura",
    name: "Bali Majapahit",
    description:
      "Hangatnya terakota batu alam, krem tropis, dan aksen ukiran emas bernuansa Pulau Dewata.",
    previewImage: "/images/themes/bali-pura.svg",
    accentColor: "#B86039",
    isPremium: true,
    sortOrder: 7,
  },
  {
    slug: "kubah-zamrud",
    name: "Kubah Zamrud",
    description:
      "Hijau zamrud teduh dengan lengkung kubah mihrab keemasan untuk nuansa pernikahan Islami yang syahdu.",
    previewImage: "/images/themes/kubah-zamrud.svg",
    accentColor: "#1B7359",
    isPremium: false,
    sortOrder: 8,
  },
  {
    slug: "malam-keemasan",
    name: "Malam Keemasan",
    description:
      "Latar hitam arang eksklusif dengan kilau tipografi emas bergaya resepsi ballroom malam hari.",
    previewImage: "/images/themes/malam-keemasan.svg",
    accentColor: "#D4AF6A",
    isPremium: true,
    sortOrder: 9,
  },
  {
    slug: "maroon-mahkota",
    name: "Maroon Mahkota",
    description:
      "Merah marun beludru berpadu ornamen garis klasik yang megah untuk perayaan adat Nusantara.",
    previewImage: "/images/themes/maroon-mahkota.svg",
    accentColor: "#8E2233",
    isPremium: true,
    sortOrder: 10,
  },
  {
    slug: "lilac-impian",
    name: "Lilac Impian",
    description:
      "Ungu lavender pastel yang lembut dan cerah bergaya kartu undangan modern Korea.",
    previewImage: "/images/themes/lilac-impian.svg",
    accentColor: "#7B5EA7",
    isPremium: false,
    sortOrder: 11,
  },
  {
    slug: "terracotta-senja",
    name: "Terracotta Senja",
    description:
      "Sentuhan koral senja, krem peach, dan ornamen hangat yang hidup serta penuh karakter.",
    previewImage: "/images/themes/terracotta-senja.svg",
    accentColor: "#C85D3B",
    isPremium: false,
    sortOrder: 12,
  },
  {
    slug: "taman-sakura",
    name: "Taman Sakura",
    description:
      "Perpaduan kelopak sakura lembut dan krem cerah untuk suasana pesta kebun penuh sukacita.",
    previewImage: "/images/themes/taman-sakura.svg",
    accentColor: "#D46A84",
    isPremium: false,
    sortOrder: 13,
  },
  {
    slug: "rustic-sage",
    name: "Rustic Sage",
    description:
      "Perpaduan hijau sage lembut dan krem alami untuk suasana pernikahan intim bernuansa taman.",
    previewImage: "/images/themes/rustic-sage.svg",
    accentColor: "#4F6658",
    isPremium: false,
    sortOrder: 14,
  },
  {
    slug: "minimalis-putih",
    name: "Minimalis Putih",
    description:
      "Ruang putih bersih bergaya editorial modern dengan proporsi tipografi tegas dan lapang.",
    previewImage: "/images/themes/minimalis-putih.svg",
    accentColor: "#24211E",
    isPremium: false,
    sortOrder: 15,
  },
  {
    slug: "monokrom-majalah",
    name: "Majalah Editorial",
    description:
      "Tata letak kontras hitam-putih bergaya sampul majalah kontemporer untuk pasangan urban.",
    previewImage: "/images/themes/monokrom-majalah.svg",
    accentColor: "#181818",
    isPremium: true,
    sortOrder: 16,
  },
];

export const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "dashboard",
  "demo",
  "faq",
  "harga",
  "login",
  "register",
  "tema",
  "_next",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
]);
