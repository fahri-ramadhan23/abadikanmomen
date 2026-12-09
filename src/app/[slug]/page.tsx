import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/server/db";
import { auth } from "@/server/auth";
import {
  RESERVED_SLUGS,
  SALUTATION_PRESETS,
  SITE_NAME,
  SITE_URL,
} from "@/lib/constants";
import { sanitizeText } from "@/lib/sanitize";
import { formatIndonesianDate } from "@/lib/utils";
import { resolveThemeComponent } from "@/themes";
import type { InvitationViewData } from "@/themes/types";
import {
  getDefaultQuizQuestions,
  type QuizQuestionItem,
} from "@/lib/palettes";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

async function loadInvitationBySlug(slug: string) {
  if (!process.env.DATABASE_URL || RESERVED_SLUGS.has(slug)) {
    return null;
  }
  try {
    return await db.invitation.findUnique({
      where: { slug },
      include: {
        theme: true,
        package: true,
        events: { orderBy: { date: "asc" } },
        gallery: { orderBy: { order: "asc" } },
        loveStories: { orderBy: { order: "asc" } },
        giftAccounts: true,
        gameScores: { orderBy: { score: "desc" }, take: 10 },
        wishes: { orderBy: { createdAt: "desc" }, take: 60 },
      },
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const inv = await loadInvitationBySlug(slug);

  if (!inv) {
    return {
      title: "Undangan Tidak Ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const now = new Date();
  const isExpired = Boolean(inv.expiresAt && inv.expiresAt < now);
  const isPublicActive = inv.status === "AKTIF" && !isExpired;

  const coupleTitle =
    inv.groomNick && inv.brideNick
      ? `${inv.groomNick} & ${inv.brideNick}`
      : inv.groomName && inv.brideName
        ? `${inv.groomName} & ${inv.brideName}`
        : inv.slug;

  const primaryDate = inv.events[0]
    ? formatIndonesianDate(inv.events[0].date)
    : "";
  const description = primaryDate
    ? `Kami mengundang Bapak/Ibu/Saudara/i untuk hadir di acara pernikahan ${coupleTitle} pada ${primaryDate}.`
    : `Undangan pernikahan digital ${coupleTitle}.`;

  const rawImage =
    inv.groomPhoto ||
    inv.bridePhoto ||
    inv.gallery[0]?.url ||
    inv.theme.previewImage;

  const ogImage = rawImage.startsWith("http")
    ? rawImage
    : `${SITE_URL.replace(/\/$/, "")}${rawImage}`;

  return {
    title: `Undangan Pernikahan ${coupleTitle}`,
    description,
    robots: {
      index: isPublicActive,
      follow: isPublicActive,
    },
    openGraph: {
      title: `Undangan Pernikahan ${coupleTitle}`,
      description,
      url: `${SITE_URL.replace(/\/$/, "")}/${inv.slug}`,
      siteName: SITE_NAME,
      locale: "id_ID",
      type: "website",
      images: [{ url: ogImage, alt: `Undangan ${coupleTitle}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `Undangan Pernikahan ${coupleTitle}`,
      description,
      images: [ogImage],
    },
  };
}

export default async function PublicInvitationPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string; preview?: string }>;
}) {
  const [{ slug }, { to, preview }] = await Promise.all([
    params,
    searchParams,
  ]);

  const inv = await loadInvitationBySlug(slug);
  if (!inv) {
    notFound();
  }

  const now = new Date();
  const isExpired =
    inv.status === "KEDALUWARSA" ||
    Boolean(inv.expiresAt && inv.expiresAt < now);

  const session = await auth();
  const isOwnerOrAdmin = Boolean(
    session?.user &&
      (session.user.role === "ADMIN" || session.user.id === inv.userId)
  );

  if (isExpired && !(isOwnerOrAdmin && preview === "1")) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-ivory px-6 py-16 text-center">
        <p className="text-xs uppercase tracking-[0.25em] text-gold">
          Masa Aktif Berakhir
        </p>
        <h1 className="mt-3 font-heading text-4xl font-semibold text-charcoal">
          Undangan Telah Selesai Ditayangkan
        </h1>
        <p className="mt-3 max-w-md text-sm text-charcoal/70">
          Terima kasih atas doa dan perhatian hangat untuk acara pernikahan ini.
          Masa tayang halaman undangan telah berakhir.
        </p>
        <div className="mt-7">
          <Button variant="outline" asChild>
            <Link href="/">Kunjungi {SITE_NAME}</Link>
          </Button>
        </div>
      </main>
    );
  }

  const isPublicActive = inv.status === "AKTIF" && !isExpired;
  const showPreviewWatermark = !isPublicActive;

  const guestName = to ? sanitizeText(to, 80) || "Tamu Undangan" : "Tamu Undangan";
  const preset = SALUTATION_PRESETS[inv.salutation];

  const rawQuiz = Array.isArray(inv.quizQuestions)
    ? (inv.quizQuestions as unknown as QuizQuestionItem[])
    : [];
  const quizQuestions =
    rawQuiz.length > 0
      ? rawQuiz
      : getDefaultQuizQuestions(
          inv.groomNick || "Mempelai Pria",
          inv.brideNick || "Mempelai Wanita"
        );

  const viewData: InvitationViewData = {
    id: inv.id,
    slug: inv.slug,
    themeSlug: inv.theme.slug,
    colorPalette: inv.colorPalette || "default",
    salutation: inv.salutation,
    salutationGreeting: preset.greeting,
    groomName: inv.groomName || "Mempelai Pria",
    groomNick: inv.groomNick || "Pria",
    groomParents: inv.groomParents,
    groomBio: inv.groomBio,
    groomPhoto: inv.groomPhoto,
    brideName: inv.brideName || "Mempelai Wanita",
    brideNick: inv.brideNick || "Wanita",
    brideParents: inv.brideParents,
    brideBio: inv.brideBio,
    bridePhoto: inv.bridePhoto,
    openingText: inv.openingText || preset.openings[0],
    closingText: inv.closingText || preset.closings[0],
    musicUrl: inv.musicUrl,
    enableGame: inv.enableGame,
    quizQuestions,
    dressCode: inv.dressCode,
    liveStreamUrl: inv.liveStreamUrl,
    removeWatermark: Boolean(
      isPublicActive && inv.package?.removeWatermark
    ),
    events: inv.events.map((ev) => ({
      id: ev.id,
      type: ev.type,
      date: ev.date.toISOString(),
      startTime: ev.startTime,
      endTime: ev.endTime,
      venueName: ev.venueName,
      address: ev.address,
      mapsUrl: ev.mapsUrl,
    })),
    gallery: inv.gallery.map((g) => ({
      id: g.id,
      url: g.url,
      caption: g.caption,
    })),
    loveStories: inv.loveStories.map((s) => ({
      id: s.id,
      title: s.title,
      date: s.date,
      body: s.body,
    })),
    giftAccounts: inv.giftAccounts.map((acc) => ({
      id: acc.id,
      type: acc.type,
      provider: acc.provider,
      accountName: acc.accountName,
      accountNumber: acc.accountNumber,
      qrUrl: acc.qrUrl,
    })),
    gameScores: inv.gameScores.map((gs) => ({
      id: gs.id,
      guestName: gs.guestName,
      gameType:
        gs.gameType === "BOUQUET"
          ? "BOUQUET"
          : gs.gameType === "MEMORY"
            ? "MEMORY"
            : "QUIZ",
      score: gs.score,
      createdAt: gs.createdAt.toISOString(),
    })),
    wishes: inv.wishes.map((w) => ({
      id: w.id,
      name: w.name,
      message: w.message,
      createdAt: w.createdAt.toISOString(),
    })),
  };

  const ThemeComponent = resolveThemeComponent(inv.theme.slug);

  return (
    <ThemeComponent
      invitation={viewData}
      guestName={guestName}
      isPreviewWatermark={showPreviewWatermark}
    />
  );
}
