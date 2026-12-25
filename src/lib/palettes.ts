export interface ColorPaletteOption {
  id: string;
  name: string;
  tagline: string;
  bg: string;
  surface: string;
  card: string;
  text: string;
  muted: string;
  accent: string;
  primary: string;
  primaryFg: string;
  border: string;
}

export const COLOR_PALETTES: ColorPaletteOption[] = [
  {
    id: "klasik-emas",
    name: "Gading & Emas",
    tagline: "Hangat, mewah, klasik",
    bg: "#FAF7F2",
    surface: "#EFE6DA",
    card: "#FFFFFF",
    text: "#24211E",
    muted: "#6B6259",
    accent: "#B8935A",
    primary: "#2F3E36",
    primaryFg: "#FAF7F2",
    border: "rgba(184, 147, 90, 0.36)",
  },
  {
    id: "rona-blush",
    name: "Rose Blush",
    tagline: "Merah muda lembut & romantis",
    bg: "#FFF5F7",
    surface: "#FDE6EC",
    card: "#FFFFFF",
    text: "#3D1E28",
    muted: "#7D5260",
    accent: "#C95B78",
    primary: "#963653",
    primaryFg: "#FFF8FA",
    border: "rgba(201, 91, 120, 0.34)",
  },
  {
    id: "biru-samudra",
    name: "Dusty Blue",
    tagline: "Biru teduh & modern elegan",
    bg: "#F3F8FC",
    surface: "#E1ECF7",
    card: "#FFFFFF",
    text: "#182B3E",
    muted: "#4F6780",
    accent: "#3B73A8",
    primary: "#1F4B75",
    primaryFg: "#F5FAFF",
    border: "rgba(59, 115, 168, 0.32)",
  },
  {
    id: "terracotta-senja",
    name: "Terracotta Senja",
    tagline: "Koral hangat & krem senja",
    bg: "#FDF5EF",
    surface: "#F8E5D7",
    card: "#FFFFFF",
    text: "#3A2119",
    muted: "#7A5446",
    accent: "#C85D3B",
    primary: "#943D22",
    primaryFg: "#FFF8F4",
    border: "rgba(200, 93, 59, 0.34)",
  },
  {
    id: "rustic-sage",
    name: "Hijau Sage",
    tagline: "Alami, sejuk, bernuansa taman",
    bg: "#EBF1EA",
    surface: "#DCE6DA",
    card: "#FBF9F3",
    text: "#243429",
    muted: "#4F6658",
    accent: "#4F6658",
    primary: "#344A3C",
    primaryFg: "#FAF8F2",
    border: "rgba(79, 102, 88, 0.32)",
  },
  {
    id: "maroon-jawa",
    name: "Maroon Klasik",
    tagline: "Merah marun adat & berwibawa",
    bg: "#FCF6F4",
    surface: "#F5E6E3",
    card: "#FFFFFF",
    text: "#36151A",
    muted: "#73484E",
    accent: "#8E2233",
    primary: "#681623",
    primaryFg: "#FFF7F5",
    border: "rgba(142, 34, 51, 0.32)",
  },
  {
    id: "lilac-lavender",
    name: "Lilac Lavender",
    tagline: "Ungu pastel manis & cerah",
    bg: "#F8F5FD",
    surface: "#ECE5F8",
    card: "#FFFFFF",
    text: "#2B1F3D",
    muted: "#64537D",
    accent: "#7B5EA7",
    primary: "#543B7A",
    primaryFg: "#FAF7FF",
    border: "rgba(123, 94, 167, 0.32)",
  },
  {
    id: "emerald-zamrud",
    name: "Hijau Zamrud",
    tagline: "Hijau permata & aksen keemasan",
    bg: "#F2F8F5",
    surface: "#DFEFE8",
    card: "#FFFFFF",
    text: "#152E25",
    muted: "#46685C",
    accent: "#1B7359",
    primary: "#134E3C",
    primaryFg: "#F4FBF8",
    border: "rgba(27, 115, 89, 0.32)",
  },
  {
    id: "cokelat-mocha",
    name: "Mocha Latte",
    tagline: "Krem kopi hangat & bersahaja",
    bg: "#FAF5EF",
    surface: "#EFE4D6",
    card: "#FFFFFF",
    text: "#322216",
    muted: "#6E5746",
    accent: "#8B5A36",
    primary: "#5A381E",
    primaryFg: "#FCF8F3",
    border: "rgba(139, 90, 54, 0.34)",
  },
  {
    id: "minimalis-monokrom",
    name: "Monokrom Bersih",
    tagline: "Hitam putih editorial tegas",
    bg: "#FFFFFF",
    surface: "#F4F3F0",
    card: "#FAF9F6",
    text: "#24211E",
    muted: "#6A655F",
    accent: "#24211E",
    primary: "#24211E",
    primaryFg: "#FFFFFF",
    border: "rgba(36, 33, 30, 0.18)",
  },
  {
    id: "malam-keemasan",
    name: "Malam Keemasan",
    tagline: "Hitam elegan & emas ballroom",
    bg: "#161514",
    surface: "#23201D",
    card: "#1D1B18",
    text: "#F7F2E8",
    muted: "#B9AE9C",
    accent: "#D4AF6A",
    primary: "#C59B52",
    primaryFg: "#161514",
    border: "rgba(212, 175, 106, 0.35)",
  },
  {
    id: "sogan-keraton",
    name: "Sogan Keraton",
    tagline: "Cokelat batik Jawa & emas klasik",
    bg: "#FBF6EE",
    surface: "#F0E3CE",
    card: "#FFFDF9",
    text: "#332112",
    muted: "#6E5239",
    accent: "#9C6B30",
    primary: "#5C3A18",
    primaryFg: "#FBF6EE",
    border: "rgba(156, 107, 48, 0.36)",
  },
  {
    id: "songket-emas",
    name: "Songket Minang",
    tagline: "Merah sirih & benang emas tenun",
    bg: "#FCF5F2",
    surface: "#F5E2DA",
    card: "#FFFDFB",
    text: "#3B1214",
    muted: "#7A4346",
    accent: "#B8832E",
    primary: "#7C1820",
    primaryFg: "#FFF9F2",
    border: "rgba(184, 131, 46, 0.38)",
  },
  {
    id: "melati-priangan",
    name: "Melati Priangan",
    tagline: "Putih melati Sunda & hijau daun",
    bg: "#F9FAF6",
    surface: "#ECEFE4",
    card: "#FFFFFF",
    text: "#1F2E23",
    muted: "#586D5D",
    accent: "#5F7D61",
    primary: "#2C4734",
    primaryFg: "#F9FAF6",
    border: "rgba(95, 125, 97, 0.32)",
  },
];

export const THEME_DEFAULT_PALETTE: Record<string, string> = {
  "klasik-emas": "klasik-emas",
  "minimalis-putih": "minimalis-monokrom",
  "rustic-sage": "rustic-sage",
  "rona-blush": "rona-blush",
  "biru-samudra": "biru-samudra",
  "terracotta-senja": "terracotta-senja",
  "jawa-keraton": "sogan-keraton",
  "maroon-mahkota": "maroon-jawa",
  "kubah-zamrud": "emerald-zamrud",
  "lilac-impian": "lilac-lavender",
  "malam-keemasan": "malam-keemasan",
  "taman-sakura": "rona-blush",
  "minang-songket": "songket-emas",
  "sunda-melati": "melati-priangan",
  "bali-pura": "terracotta-senja",
  "monokrom-majalah": "minimalis-monokrom",
};

export function resolveColorPalette(
  paletteId: string | null | undefined,
  themeSlug: string
): ColorPaletteOption {
  const effectiveId =
    !paletteId || paletteId === "default"
      ? THEME_DEFAULT_PALETTE[themeSlug] ?? "klasik-emas"
      : paletteId;

  return (
    COLOR_PALETTES.find((p) => p.id === effectiveId) ?? COLOR_PALETTES[0]!
  );
}

export interface QuizQuestionItem {
  question: string;
  options: [string, string, string];
  answerIndex: number;
}

export function getDefaultQuizQuestions(
  groomNick = "Mempelai Pria",
  brideNick = "Mempelai Wanita"
): QuizQuestionItem[] {
  return [
    {
      question: `Di mana ${groomNick} dan ${brideNick} pertama kali saling mengenal?`,
      options: [
        "Acara pameran & diskusi komunitas",
        "Bangku sekolah menengah",
        "Perjalanan liburan keluar kota",
      ],
      answerIndex: 0,
    },
    {
      question: "Apa kegiatan favorit yang paling sering kami lakukan bersama di akhir pekan?",
      options: [
        "Mendaki gunung setiap minggu",
        "Mencoba kedai kopi pagi & toko buku",
        "Menonton konser musik rock",
      ],
      answerIndex: 1,
    },
    {
      question: `Siapa yang lebih dulu gugup menjelang hari lamaran keluarga?`,
      options: [
        groomNick,
        brideNick,
        "Keduanya sama-sama deg-degan",
      ],
      answerIndex: 2,
    },
  ];
}
