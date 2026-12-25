import type { ComponentType } from "react";
import type { InvitationViewData, ThemeComponentProps } from "@/themes/types";
import { KlasikEmasTheme } from "@/themes/klasik-emas";
import { MinimalisPutihTheme } from "@/themes/minimalis-putih";
import { RusticSageTheme } from "@/themes/rustic-sage";
import { RonaBlushTheme } from "@/themes/rona-blush";
import { BiruSamudraTheme } from "@/themes/biru-samudra";
import { TerracottaSenjaTheme } from "@/themes/terracotta-senja";
import { JawaKeratonTheme } from "@/themes/jawa-keraton";
import { MaroonMahkotaTheme } from "@/themes/maroon-mahkota";
import { KubahZamrudTheme } from "@/themes/kubah-zamrud";
import { LilacImpianTheme } from "@/themes/lilac-impian";
import { MalamKeemasanTheme } from "@/themes/malam-keemasan";
import { TamanSakuraTheme } from "@/themes/taman-sakura";
import { MinangSongketTheme } from "@/themes/minang-songket";
import { SundaMelatiTheme } from "@/themes/sunda-melati";
import { BaliPuraTheme } from "@/themes/bali-pura";
import { MonokromMajalahTheme } from "@/themes/monokrom-majalah";
import { SALUTATION_PRESETS, type KnownThemeSlug } from "@/lib/constants";
import {
  THEME_DEFAULT_PALETTE,
  getDefaultQuizQuestions,
} from "@/lib/palettes";

export const THEME_COMPONENTS: Record<
  string,
  ComponentType<ThemeComponentProps>
> = {
  "klasik-emas": KlasikEmasTheme,
  "rona-blush": RonaBlushTheme,
  "biru-samudra": BiruSamudraTheme,
  "terracotta-senja": TerracottaSenjaTheme,
  "rustic-sage": RusticSageTheme,
  "minimalis-putih": MinimalisPutihTheme,
  "jawa-keraton": JawaKeratonTheme,
  "maroon-mahkota": MaroonMahkotaTheme,
  "kubah-zamrud": KubahZamrudTheme,
  "lilac-impian": LilacImpianTheme,
  "malam-keemasan": MalamKeemasanTheme,
  "taman-sakura": TamanSakuraTheme,
  "minang-songket": MinangSongketTheme,
  "sunda-melati": SundaMelatiTheme,
  "bali-pura": BaliPuraTheme,
  "monokrom-majalah": MonokromMajalahTheme,
};

export function resolveThemeComponent(
  themeSlug: string
): ComponentType<ThemeComponentProps> {
  return THEME_COMPONENTS[themeSlug] ?? KlasikEmasTheme;
}

export function buildDemoInvitationData(
  themeSlug: KnownThemeSlug,
  paletteOverride?: string
): InvitationViewData {
  const eventDate = new Date();
  eventDate.setDate(eventDate.getDate() + 64);
  eventDate.setHours(8, 0, 0, 0);

  const salutation =
    themeSlug === "minimalis-putih" || themeSlug === "biru-samudra"
      ? "UMUM"
      : themeSlug === "rustic-sage"
        ? "KRISTIANI"
        : "ISLAMI";

  const preset = SALUTATION_PRESETS[salutation];

  return {
    id: `demo-${themeSlug}`,
    slug: `demo-${themeSlug}`,
    themeSlug,
    colorPalette:
      paletteOverride || THEME_DEFAULT_PALETTE[themeSlug] || "klasik-emas",
    salutation,
    salutationGreeting: preset.greeting,
    groomName: "Aras Pramudya, S.Ars.",
    groomNick: "Aras",
    groomParents:
      "Putra pertama Bapak H. Hendra Pramudya & Ibu Hj. Ratna Wulan",
    groomBio: "Arsitek pencinta kopi pagi dan sketsa bangunan klasik.",
    groomPhoto: "/images/demo/groom.svg",
    brideName: "Nadia Kusumawardhani, M.Psi.",
    brideNick: "Nadia",
    brideParents:
      "Putri kedua Bapak Ir. Bambang Kusuma & Ibu Dra. Sri Handayani",
    brideBio: "Psikolog yang gemar merangkai bunga kering dan membaca sastra.",
    bridePhoto: "/images/demo/bride.svg",
    openingText: preset.openings[0],
    closingText: preset.closings[0],
    musicUrl: "/audio/embun-pagi.wav",
    enableGame: true,
    quizQuestions: getDefaultQuizQuestions("Aras", "Nadia"),
    dressCode: "Busana Formal / Batik Bernuansa Pastel & Earth Tone",
    liveStreamUrl: "https://youtube.com",
    removeWatermark: false,
    events: [
      {
        id: "demo-ev-1",
        type: "AKAD",
        date: eventDate.toISOString(),
        startTime: "08.00 WIB",
        endTime: "10.00 WIB",
        venueName: "Pendopo Agung Ambarrukmo",
        address:
          "Jl. Laksda Adisucipto No. 81, Caturtunggal, Sleman, DI Yogyakarta",
        mapsUrl: "https://maps.google.com/?q=Pendopo+Ambarrukmo+Yogyakarta",
      },
      {
        id: "demo-ev-2",
        type: "RESEPSI",
        date: eventDate.toISOString(),
        startTime: "11.30 WIB",
        endTime: "14.00 WIB",
        venueName: "Taman & Balai Kasultanan",
        address:
          "Jl. Laksda Adisucipto No. 81, Caturtunggal, Sleman, DI Yogyakarta",
        mapsUrl: "https://maps.google.com/?q=Royal+Ambarrukmo+Yogyakarta",
      },
    ],
    gallery: [
      {
        id: "g-1",
        url: "/images/demo/gallery-1.svg",
        caption: "Sore di Kebun Teh",
      },
      {
        id: "g-2",
        url: "/images/demo/gallery-2.svg",
        caption: "Langkah Bersama",
      },
      {
        id: "g-3",
        url: "/images/demo/gallery-3.svg",
        caption: "Hari Pertemuan Keluarga",
      },
      {
        id: "g-4",
        url: "/images/demo/gallery-4.svg",
        caption: "Menuju Hari Bahagia",
      },
    ],
    loveStories: [
      {
        id: "ls-1",
        title: "Pertemuan Pertama",
        date: "September 2022",
        body: "Berawal dari diskusi pameran arsitektur ruang publik di Yogyakarta, percakapan singkat berlanjut menjadi persahabatan yang saling menguatkan.",
      },
      {
        id: "ls-2",
        title: "Mengenal Keluarga",
        date: "Mei 2024",
        body: "Setelah dua tahun berjalan beriringan, kami meyakini langkah untuk memperkenalkan kedua keluarga besar dalam suasana hangat.",
      },
      {
        id: "ls-3",
        title: "Lamaran Resmi",
        date: "Januari 2026",
        body: "Di hadapan kedua orang tua, niat tulus diikrarkan untuk melangkah bersama menuju jenjang pernikahan.",
      },
    ],
    giftAccounts: [
      {
        id: "gf-1",
        type: "BANK",
        provider: "SeaBank",
        accountName: "Moh Fahri Ramadhan",
        accountNumber: "901944928020",
        qrUrl: null,
      },
      {
        id: "gf-2",
        type: "BANK",
        provider: "Alamat Kirim Kado",
        accountName: "Nadia Kusumawardhani (0822-4406-4855)",
        accountNumber: "Jl. Kaliurang Km 7, Condongcatur, Sleman, DI Yogyakarta",
        qrUrl: null,
      },
    ],
    gameScores: [
      {
        id: "gs-1",
        guestName: "Dinda Saraswati",
        gameType: "BOUQUET",
        score: 145,
        createdAt: new Date().toISOString(),
      },
      {
        id: "gs-2",
        guestName: "Raka Mahardika",
        gameType: "QUIZ",
        score: 100,
        createdAt: new Date().toISOString(),
      },
    ],
    wishes: [
      {
        id: "w-1",
        name: "Raka Mahardika",
        message:
          "Selamat berbahagia Aras dan Nadia. Semoga rumah tangganya senantiasa dinaungi keteduhan dan keberkahan.",
        createdAt: new Date().toISOString(),
      },
      {
        id: "w-2",
        name: "Dinda Saraswati",
        message:
          "Turut bersukacita untuk kalian berdua. Lancar seluruh persiapan hingga hari pernikahan.",
        createdAt: new Date().toISOString(),
      },
    ],
  };
}
