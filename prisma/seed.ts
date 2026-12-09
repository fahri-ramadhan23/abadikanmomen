import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  DEFAULT_PACKAGES,
  DEFAULT_PAYMENT_ACCOUNTS,
  DEFAULT_THEMES,
  DEFAULT_WA_NUMBER,
  SALUTATION_PRESETS,
  SITE_NAME,
} from "../src/lib/constants";
import { getDefaultQuizQuestions } from "../src/lib/palettes";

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
      name: "Moh Fahri Ramadhan",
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
    paymentAccounts: DEFAULT_PAYMENT_ACCOUNTS,
  };

  for (const [key, value] of Object.entries(defaultSettings)) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  const blushTheme = await prisma.theme.findUniqueOrThrow({
    where: { slug: "rona-blush" },
  });
  const blueTheme = await prisma.theme.findUniqueOrThrow({
    where: { slug: "biru-samudra" },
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
  const demoQuiz = JSON.parse(
    JSON.stringify(getDefaultQuizQuestions("Aras", "Nadia"))
  );

  if (!existingDemo) {
    await prisma.invitation.create({
      data: {
        userId: admin.id,
        themeId: blushTheme.id,
        packageId: exclusivePkg.id,
        slug: demoSlug,
        status: "AKTIF",
        colorPalette: "rona-blush",
        enableGame: true,
        quizQuestions: demoQuiz,
        dressCode: "Busana Formal / Batik Bernuansa Pastel & Rose",
        liveStreamUrl: "https://youtube.com",
        salutation: "ISLAMI",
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
        brideBio:
          "Psikolog yang gemar merangkai bunga kering dan membaca sastra.",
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
              address:
                "Jl. Laksda Adisucipto No. 81, Caturtunggal, Sleman, DI Yogyakarta",
              mapsUrl: "https://maps.google.com/?q=Pendopo+Ambarrukmo+Yogyakarta",
            },
            {
              type: "RESEPSI",
              date: weddingDate,
              startTime: "11.30 WIB",
              endTime: "14.00 WIB",
              venueName: "Balai Kasultanan Ambarrukmo",
              address:
                "Jl. Laksda Adisucipto No. 81, Caturtunggal, Sleman, DI Yogyakarta",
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
              body: "Berawal dari diskusi pameran ruang publik di Yogyakarta, percakapan singkat berlanjut menjadi persahabatan hangat.",
              order: 0,
            },
            {
              title: "Mengenal Keluarga",
              date: "Mei 2024",
              body: "Setelah dua tahun saling mendukung dalam suka dan duka, kami meyakini langkah mempertemukan kedua keluarga.",
              order: 1,
            },
            {
              title: "Khitbah & Lamaran",
              date: "Januari 2026",
              body: "Di hadapan kedua orang tua dan kerabat terdekat, janji keseriusan terucap menuju ikatan pernikahan.",
              order: 2,
            },
          ],
        },
        giftAccounts: {
          create: [
            {
              type: "BANK",
              provider: "SeaBank",
              accountName: "Moh Fahri Ramadhan",
              accountNumber: "901944928020",
            },
          ],
        },
        gameScores: {
          create: [
            { guestName: "Dinda Saraswati", gameType: "BOUQUET", score: 145 },
            { guestName: "Raka Mahardika", gameType: "QUIZ", score: 100 },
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
  } else {
    await prisma.invitation.update({
      where: { id: existingDemo.id },
      data: {
        themeId: blushTheme.id,
        colorPalette: "rona-blush",
        enableGame: true,
        quizQuestions: demoQuiz,
        dressCode: "Busana Formal / Batik Bernuansa Pastel & Rose",
        liveStreamUrl: "https://youtube.com",
      },
    });
    await prisma.giftAccount.deleteMany({
      where: { invitationId: existingDemo.id },
    });
    await prisma.giftAccount.create({
      data: {
        invitationId: existingDemo.id,
        type: "BANK",
        provider: "SeaBank",
        accountName: "Moh Fahri Ramadhan",
        accountNumber: "901944928020",
      },
    });
    const scoreCount = await prisma.gameScore.count({
      where: { invitationId: existingDemo.id },
    });
    if (scoreCount === 0) {
      await prisma.gameScore.createMany({
        data: [
          {
            invitationId: existingDemo.id,
            guestName: "Dinda Saraswati",
            gameType: "BOUQUET",
            score: 145,
          },
          {
            invitationId: existingDemo.id,
            guestName: "Raka Mahardika",
            gameType: "QUIZ",
            score: 100,
          },
        ],
      });
    }
  }

  const secondSlug = "reza-dan-nadira";
  const existingSecond = await prisma.invitation.findUnique({
    where: { slug: secondSlug },
  });

  if (!existingSecond) {
    await prisma.invitation.create({
      data: {
        userId: admin.id,
        themeId: blueTheme.id,
        packageId: exclusivePkg.id,
        slug: secondSlug,
        status: "AKTIF",
        colorPalette: "biru-samudra",
        enableGame: true,
        quizQuestions: JSON.parse(
          JSON.stringify(getDefaultQuizQuestions("Reza", "Nadira"))
        ),
        dressCode: "Smart Casual Bernuansa Biru Muda / Putih",
        liveStreamUrl: "https://youtube.com",
        salutation: "ISLAMI",
        groomName: "Reza Mahendra, S.T.",
        groomNick: "Reza",
        groomParents: "Putra Bapak H. Surya Mahendra & Ibu Hj. Lestari",
        groomBio: "Insinyur perangkat lunak yang gemar fotografi lanskap.",
        groomPhoto: "/images/demo/groom.svg",
        brideName: "Nadira Putri Aulia, S.Ked.",
        brideNick: "Nadira",
        brideParents: "Putri Bapak dr. Ahmad Aulia & Ibu Hj. Sofia",
        brideBio: "Dokter muda pencinta musik akustik dan teh melati.",
        bridePhoto: "/images/demo/bride.svg",
        openingText: SALUTATION_PRESETS.ISLAMI.openings[0],
        closingText: SALUTATION_PRESETS.ISLAMI.closings[0],
        musicUrl: "/audio/senja-temaram.wav",
        expiresAt: expiryDate,
        events: {
          create: [
            {
              type: "AKAD",
              date: weddingDate,
              startTime: "08.00 WIB",
              endTime: "10.00 WIB",
              venueName: "Masjid Raya Al-Jabbar",
              address: "Jl. Cimincrang No. 14, Gedebage, Kota Bandung",
              mapsUrl: "https://maps.google.com/?q=Masjid+Raya+Al+Jabbar+Bandung",
            },
            {
              type: "RESEPSI",
              date: weddingDate,
              startTime: "11.30 WIB",
              endTime: "14.30 WIB",
              venueName: "Pine Hill Cibodas",
              address: "Jl. Maribaya Timur, Lembang, Bandung Barat",
              mapsUrl: "https://maps.google.com/?q=Pine+Hill+Cibodas+Bandung",
            },
          ],
        },
        gallery: {
          create: [
            { url: "/images/demo/gallery-1.svg", caption: "Pagi di Lembang", order: 0 },
            { url: "/images/demo/gallery-2.svg", caption: "Cerita Bersama", order: 1 },
            { url: "/images/demo/gallery-3.svg", caption: "Momen Pertunangan", order: 2 },
            { url: "/images/demo/gallery-4.svg", caption: "Menuju Pelaminan", order: 3 },
          ],
        },
        loveStories: {
          create: [
            {
              title: "Awal Perkenalan",
              date: "Maret 2023",
              body: "Bertemu dalam kegiatan bakti sosial kesehatan di Jawa Barat dan mulai bertukar cerita.",
              order: 0,
            },
            {
              title: "Lamaran Keluarga",
              date: "Februari 2026",
              body: "Kedua keluarga berkumpul di Bandung untuk mengikat janji menuju hari pernikahan.",
              order: 1,
            },
          ],
        },
        giftAccounts: {
          create: [
            {
              type: "BANK",
              provider: "SeaBank",
              accountName: "Moh Fahri Ramadhan",
              accountNumber: "901944928020",
            },
          ],
        },
        gameScores: {
          create: [
            { guestName: "Fajar Nugraha", gameType: "BOUQUET", score: 170 },
            { guestName: "Alya Putri", gameType: "QUIZ", score: 100 },
          ],
        },
        wishes: {
          create: [
            {
              name: "Fajar Nugraha",
              message:
                "Selamat menempuh hidup baru Reza & Nadira! Semoga sakinah mawaddah warahmah.",
            },
          ],
        },
      },
    });
  }

  // Sample customer (USER) account with complete invitation, guests, RSVPs, and orders
  const customerHash = await bcrypt.hash("UserAbadikan2026!", 12);
  const customer = await prisma.user.upsert({
    where: { email: "pelanggan@abadikanmomen.id" },
    update: {
      passwordHash: customerHash,
      role: "USER",
      isActive: true,
    },
    create: {
      name: "Citra Maharani",
      email: "pelanggan@abadikanmomen.id",
      passwordHash: customerHash,
      role: "USER",
      isActive: true,
    },
  });

  const keratonTheme = await prisma.theme.findUniqueOrThrow({
    where: { slug: "jawa-keraton" },
  });
  const malamTheme = await prisma.theme.findUniqueOrThrow({
    where: { slug: "malam-keemasan" },
  });
  const premiumPkg = await prisma.package.findUniqueOrThrow({
    where: { slug: "premium" },
  });

  let customerInv = await prisma.invitation.findUnique({
    where: { slug: "putra-dan-citra" },
  });

  if (!customerInv) {
    customerInv = await prisma.invitation.create({
      data: {
        userId: customer.id,
        themeId: keratonTheme.id,
        packageId: premiumPkg.id,
        slug: "putra-dan-citra",
        status: "AKTIF",
        colorPalette: "sogan-keraton",
        enableGame: true,
        quizQuestions: JSON.parse(
          JSON.stringify(getDefaultQuizQuestions("Putra", "Citra"))
        ),
        dressCode: "Batik / Kebaya Bernuansa Cokelat Sogan & Krem",
        liveStreamUrl: "https://youtube.com",
        salutation: "ISLAMI",
        groomName: "Putra Wijaya, S.E.",
        groomNick: "Putra",
        groomParents: "Putra Bapak H. Suryono Wijaya & Ibu Hj. Endang",
        groomBio: "Pengusaha kuliner nusantara di Surakarta.",
        groomPhoto: "/images/demo/groom.svg",
        brideName: "Citra Maharani, S.Ds.",
        brideNick: "Citra",
        brideParents: "Putri Bapak Drs. Prabowo & Ibu Hj. Kartika",
        brideBio: "Desainer tekstil dan pecinta batik klasik.",
        bridePhoto: "/images/demo/bride.svg",
        openingText: SALUTATION_PRESETS.ISLAMI.openings[0],
        closingText: SALUTATION_PRESETS.ISLAMI.closings[0],
        musicUrl: "/audio/janji-suci.wav",
        expiresAt: expiryDate,
        events: {
          create: [
            {
              type: "AKAD",
              date: weddingDate,
              startTime: "08.00 WIB",
              endTime: "10.00 WIB",
              venueName: "Ndalam Wuryaningratan",
              address: "Jl. Brigjend Slamet Riyadi No. 261, Surakarta",
              mapsUrl: "https://maps.google.com/?q=Ndalam+Wuryaningratan+Solo",
            },
            {
              type: "RESEPSI",
              date: weddingDate,
              startTime: "11.00 WIB",
              endTime: "13.30 WIB",
              venueName: "Gedung Graha Saba Buana",
              address: "Jl. Letjen Suprapto No. 80B, Sumber, Surakarta",
              mapsUrl: "https://maps.google.com/?q=Graha+Saba+Buana+Solo",
            },
          ],
        },
        gallery: {
          create: [
            { url: "/images/demo/gallery-1.svg", caption: "Taman Keraton", order: 0 },
            { url: "/images/demo/gallery-2.svg", caption: "Sesi Prewedding Batik", order: 1 },
            { url: "/images/demo/gallery-3.svg", caption: "Momen Lamaran", order: 2 },
          ],
        },
        loveStories: {
          create: [
            {
              title: "Pertemuan di Pameran Kriya",
              date: "Agustus 2023",
              body: "Berkenalan di pameran batik Surakarta dan menemukan banyak kesamaan impian.",
              order: 0,
            },
            {
              title: "Peningsetan & Lamaran",
              date: "Maret 2026",
              body: "Kedua keluarga bersilaturahmi hangat untuk meminang dan menentukan hari baik.",
              order: 1,
            },
          ],
        },
        guests: {
          create: [
            { name: "Bpk. H. Suryono & Ibu", phone: "6281234567801", sentAt: new Date() },
            { name: "Keluarga dr. Hendrawan", phone: "6281234567802", sentAt: new Date() },
            { name: "Rina Wulandari", phone: "6281234567803" },
            { name: "Dimas Pratama", phone: "6281234567804" },
            { name: "Ibu Hj. Kartika Sari", phone: "" },
          ],
        },
        rsvps: {
          create: [
            { guestName: "Bpk. H. Suryono & Ibu", status: "HADIR", guestCount: 2 },
            { guestName: "Keluarga dr. Hendrawan", status: "HADIR", guestCount: 3 },
            { guestName: "Dimas Pratama", status: "TIDAK_HADIR", guestCount: 0 },
          ],
        },
        wishes: {
          create: [
            {
              name: "Keluarga dr. Hendrawan",
              message: "Nderek mangayubagya Putra & Citra. Semoga menjadi keluarga sakinah mawaddah warahmah.",
            },
            {
              name: "Rina Wulandari",
              message: "Selamat berbahagia Citra & Putra! Lancar sampai hari H.",
            },
          ],
        },
        giftAccounts: {
          create: [
            {
              type: "BANK",
              provider: "SeaBank",
              accountName: "Moh Fahri Ramadhan",
              accountNumber: "901944928020",
            },
          ],
        },
        gameScores: {
          create: [
            { guestName: "Rina Wulandari", gameType: "MEMORY", score: 170 },
            { guestName: "Dimas Pratama", gameType: "QUIZ", score: 100 },
          ],
        },
        orders: {
          create: [
            {
              userId: customer.id,
              packageId: premiumPkg.id,
              amount: premiumPkg.price,
              status: "PAID",
              paymentMethod: "Transfer SeaBank",
              paidAt: new Date(),
              note: "Pembayaran SeaBank terverifikasi",
            },
          ],
        },
      },
    });
  }

  const pendingInv = await prisma.invitation.findUnique({
    where: { slug: "fajar-dan-intan" },
  });
  if (!pendingInv) {
    await prisma.invitation.create({
      data: {
        userId: customer.id,
        themeId: malamTheme.id,
        packageId: exclusivePkg.id,
        slug: "fajar-dan-intan",
        status: "MENUNGGU_PEMBAYARAN",
        colorPalette: "malam-keemasan",
        enableGame: true,
        quizQuestions: JSON.parse(
          JSON.stringify(getDefaultQuizQuestions("Fajar", "Intan"))
        ),
        salutation: "UMUM",
        groomName: "Fajar Pratama",
        groomNick: "Fajar",
        brideName: "Intan Permata",
        brideNick: "Intan",
        openingText: SALUTATION_PRESETS.UMUM.openings[0],
        closingText: SALUTATION_PRESETS.UMUM.closings[0],
        musicUrl: "/audio/embun-pagi.wav",
        orders: {
          create: [
            {
              userId: customer.id,
              packageId: exclusivePkg.id,
              amount: exclusivePkg.price,
              status: "PENDING",
            },
          ],
        },
      },
    });
  }

  console.log(
    `Seed completed. Admin: ${admin.email} | User: ${customer.email} | UserInvitationId: ${customerInv.id}`
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
