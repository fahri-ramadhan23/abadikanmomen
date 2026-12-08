import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  DEFAULT_PACKAGES,
  DEFAULT_THEMES,
  DEFAULT_WA_NUMBER,
  SALUTATION_PRESETS,
  SITE_NAME,
} from "../src/lib/constants";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = (
    process.env.ADMIN_EMAIL || "admin@abadikanmomen.id"
  ).toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword) {
    throw new Error(
      "ADMIN_PASSWORD environment variable is required before running seed."
    );
  }

  const adminPasswordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      isActive: true,
    },
    create: {
      name: "Administrator Abadikan Momen",
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      isActive: true,
    },
  });

  for (const pkg of DEFAULT_PACKAGES) {
    await prisma.package.upsert({
      where: { slug: pkg.slug },
      update: {
        name: pkg.name,
        description: pkg.description,
        price: pkg.price,
        durationMonths: pkg.durationMonths,
        maxPhotos: pkg.maxPhotos,
        features: pkg.features,
        hasMusic: pkg.hasMusic,
        hasWishes: pkg.hasWishes,
        hasDigitalGift: pkg.hasDigitalGift,
        hasLoveStory: pkg.hasLoveStory,
        removeWatermark: pkg.removeWatermark,
        customSlug: pkg.customSlug,
        allThemes: pkg.allThemes,
        isPopular: pkg.isPopular,
        sortOrder: pkg.sortOrder,
        isActive: true,
      },
      create: {
        ...pkg,
        isActive: true,
      },
    });
  }

  for (const theme of DEFAULT_THEMES) {
    await prisma.theme.upsert({
      where: { slug: theme.slug },
      update: {
        name: theme.name,
        description: theme.description,
        previewImage: theme.previewImage,
        accentColor: theme.accentColor,
        isPremium: theme.isPremium,
        sortOrder: theme.sortOrder,
        isActive: true,
      },
      create: {
        ...theme,
        isActive: true,
      },
    });
  }

  const defaultSettings: Record<string, string> = {
    brandName: SITE_NAME,
    waNumber: DEFAULT_WA_NUMBER,
    paymentAccounts:
      "BCA 7410-8829-10 a.n. Abadikan Momen Digital | Mandiri 137-00-2194810-4 a.n. Abadikan Momen Digital",
  };

  for (const [key, value] of Object.entries(defaultSettings)) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  const classicTheme = await prisma.theme.findUniqueOrThrow({
    where: { slug: "klasik-emas" },
  });
  const exclusivePkg = await prisma.package.findUniqueOrThrow({
    where: { slug: "exclusive" },
  });

  const weddingDate = new Date();
  weddingDate.setMonth(weddingDate.getMonth() + 2);
  weddingDate.setHours(8, 0, 0, 0);

  const expiryDate = new Date();
  expiryDate.setFullYear(expiryDate.getFullYear() + 1);

  const demoSlug = "aras-dan-nadia";
  const existingDemo = await prisma.invitation.findUnique({
    where: { slug: demoSlug },
  });

  if (!existingDemo) {
    await prisma.invitation.create({
      data: {
        userId: admin.id,
        themeId: classicTheme.id,
        packageId: exclusivePkg.id,
        slug: demoSlug,
        status: "AKTIF",
        salutation: "ISLAMI",
        groomName: "Aras Pramudya, S.Ars.",
        groomNick: "Aras",
        groomParents: "Putra pertama Bapak H. Hendra Pramudya & Ibu Hj. Ratna Wulan",
        groomBio: "Arsitek pencinta kopi pagi dan sketsa bangunan klasik.",
        groomPhoto: "/images/demo/groom.svg",
        brideName: "Nadia Kusumawardhani, M.Psi.",
        brideNick: "Nadia",
        brideParents: "Putri kedua Bapak Ir. Bambang Kusuma & Ibu Dra. Sri Handayani",
        brideBio: "Psikolog yang gemar merangkai bunga kering dan membaca sastra.",
        bridePhoto: "/images/demo/bride.svg",
        openingText: SALUTATION_PRESETS.ISLAMI.openings[0],
        closingText: SALUTATION_PRESETS.ISLAMI.closings[0],
        musicUrl: "/audio/embun-pagi.wav",
        expiresAt: expiryDate,
        events: {
          create: [
            {
              type: "AKAD",
              date: weddingDate,
              startTime: "08.00 WIB",
              endTime: "10.00 WIB",
              venueName: "Pendopo Agung Ambarrukmo",
              address: "Jl. Laksda Adisucipto No. 81, Caturtunggal, Sleman, DI Yogyakarta",
              mapsUrl: "https://maps.google.com/?q=Pendopo+Ambarrukmo+Yogyakarta",
            },
            {
              type: "RESEPSI",
              date: weddingDate,
              startTime: "11.30 WIB",
              endTime: "14.00 WIB",
              venueName: "Balai Kasultanan Ambarrukmo",
              address: "Jl. Laksda Adisucipto No. 81, Caturtunggal, Sleman, DI Yogyakarta",
              mapsUrl: "https://maps.google.com/?q=Royal+Ambarrukmo+Yogyakarta",
            },
          ],
        },
        gallery: {
          create: [
            { url: "/images/demo/gallery-1.svg", caption: "Sore di Kebun Teh", order: 0 },
            { url: "/images/demo/gallery-2.svg", caption: "Langkah Bersama", order: 1 },
            { url: "/images/demo/gallery-3.svg", caption: "Hari Lamaran Keluarga", order: 2 },
            { url: "/images/demo/gallery-4.svg", caption: "Menuju Hari Bahagia", order: 3 },
          ],
        },
        loveStories: {
          create: [
            {
              title: "Pertemuan Pertama",
              date: "September 2022",
              body: "Berawal dari diskusi pameran ruang publik di Yogyakarta, percakapan singkat tentang buku favorit berlanjut menjadi persahabatan hangat.",
              order: 0,
            },
            {
              title: "Mengenal Keluarga",
              date: "Mei 2024",
              body: "Setelah dua tahun saling mendukung dalam suka dan duka, kami meyakini langkah untuk mempertemukan kedua keluarga.",
              order: 1,
            },
            {
              title: "Khitbah & Lamaran",
              date: "Januari 2026",
              body: "Di hadapan kedua orang tua dan kerabat terdekat, janji keseriusan terucap sebagai awal menuju ikatan pernikahan.",
              order: 2,
            },
          ],
        },
        giftAccounts: {
          create: [
            {
              type: "BANK",
              provider: "Bank Central Asia (BCA)",
              accountName: "Aras Pramudya",
              accountNumber: "8420917362",
            },
            {
              type: "BANK",
              provider: "Bank Mandiri",
              accountName: "Nadia Kusumawardhani",
              accountNumber: "1370028491025",
            },
          ],
        },
        rsvps: {
          create: [
            { guestName: "Raka Mahardika", status: "HADIR", guestCount: 2 },
            { guestName: "Dinda Saraswati", status: "HADIR", guestCount: 1 },
          ],
        },
        wishes: {
          create: [
            {
              name: "Raka Mahardika",
              message:
                "Selamat menempuh hidup baru Aras dan Nadia. Semoga rumah tangganya senantiasa diberkahi ketenangan dan kebahagiaan.",
            },
            {
              name: "Dinda Saraswati",
              message:
                "Turut berbahagia untuk kalian berdua. Lancar hingga hari acara dan langgeng selamanya.",
            },
          ],
        },
      },
    });
  }

  console.log(`Seed completed. Admin account ready: ${admin.email}`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
