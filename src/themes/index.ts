import type { ComponentType } from "react";
import type { InvitationViewData, ThemeComponentProps } from "@/themes/types";
import { KlasikEmasTheme } from "@/themes/klasik-emas";
import { MinimalisPutihTheme } from "@/themes/minimalis-putih";
import { RusticSageTheme } from "@/themes/rustic-sage";
import { SALUTATION_PRESETS } from "@/lib/constants";

export const THEME_COMPONENTS: Record<
  string,
  ComponentType<ThemeComponentProps>
> = {
  "klasik-emas": KlasikEmasTheme,
  "minimalis-putih": MinimalisPutihTheme,
  "rustic-sage": RusticSageTheme,
};

export function resolveThemeComponent(
  themeSlug: string
): ComponentType<ThemeComponentProps> {
  return THEME_COMPONENTS[themeSlug] ?? KlasikEmasTheme;
}

export function buildDemoInvitationData(
  themeSlug: "klasik-emas" | "minimalis-putih" | "rustic-sage"
): InvitationViewData {
  const eventDate = new Date();
  eventDate.setDate(eventDate.getDate() + 64);
  eventDate.setHours(8, 0, 0, 0);

  const salutation =
    themeSlug === "minimalis-putih"
      ? "UMUM"
      : themeSlug === "rustic-sage"
        ? "KRISTIANI"
        : "ISLAMI";

  const preset = SALUTATION_PRESETS[salutation];

  return {
    id: `demo-${themeSlug}`,
    slug: `demo-${themeSlug}`,
    themeSlug,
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
        provider: "Bank Central Asia (BCA)",
        accountName: "Aras Pramudya",
        accountNumber: "8420917362",
        qrUrl: null,
      },
      {
        id: "gf-2",
        type: "BANK",
        provider: "Bank Mandiri",
        accountName: "Nadia Kusumawardhani",
        accountNumber: "1370028491025",
        qrUrl: null,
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
