import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/server/auth";
import { db } from "@/server/db";
import { getPublicSiteConfig } from "@/server/queries/public";
import {
  InvitationBuilder,
  type BuilderInitialData,
} from "@/components/dashboard/invitation-builder";
import {
  getDefaultQuizQuestions,
  type QuizQuestionItem,
} from "@/lib/palettes";

export const metadata: Metadata = {
  title: "Edit Undangan",
};

export default async function EditUndanganPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ step?: string }>;
}) {
  const [user, { id }, { step }, site] = await Promise.all([
    requireUser(),
    params,
    searchParams,
    getPublicSiteConfig(),
  ]);

  const [invitation, themes, packages] = await Promise.all([
    db.invitation.findFirst({
      where: user.role === "ADMIN" ? { id } : { id, userId: user.id },
      include: {
        events: { orderBy: { date: "asc" } },
        gallery: { orderBy: { order: "asc" } },
        loveStories: { orderBy: { order: "asc" } },
        giftAccounts: true,
      },
    }),
    db.theme.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    db.package.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  if (!invitation) {
    notFound();
  }

  const rawQuiz = Array.isArray(invitation.quizQuestions)
    ? (invitation.quizQuestions as unknown as QuizQuestionItem[])
    : [];

  const initialData: BuilderInitialData = {
    id: invitation.id,
    slug: invitation.slug,
    status: invitation.status,
    themeId: invitation.themeId,
    packageId: invitation.packageId,
    colorPalette: invitation.colorPalette || "default",
    enableGame: invitation.enableGame,
    quizQuestions:
      rawQuiz.length > 0
        ? rawQuiz
        : getDefaultQuizQuestions(
            invitation.groomNick || "Mempelai Pria",
            invitation.brideNick || "Mempelai Wanita"
          ),
    dressCode: invitation.dressCode ?? "",
    liveStreamUrl: invitation.liveStreamUrl ?? "",
    salutation: invitation.salutation,
    groomName: invitation.groomName,
    groomNick: invitation.groomNick,
    groomParents: invitation.groomParents,
    groomBio: invitation.groomBio ?? "",
    groomPhoto: invitation.groomPhoto,
    brideName: invitation.brideName,
    brideNick: invitation.brideNick,
    brideParents: invitation.brideParents,
    brideBio: invitation.brideBio ?? "",
    bridePhoto: invitation.bridePhoto,
    openingText: invitation.openingText,
    closingText: invitation.closingText,
    musicUrl: invitation.musicUrl,
    events: invitation.events.map((ev) => ({
      type: ev.type,
      date: ev.date.toISOString().slice(0, 10),
      startTime: ev.startTime,
      endTime: ev.endTime ?? "",
      venueName: ev.venueName,
      address: ev.address,
      mapsUrl: ev.mapsUrl ?? "",
    })),
    gallery: invitation.gallery.map((g) => ({
      key: g.id,
      url: g.url,
      caption: g.caption ?? "",
    })),
    loveStories: invitation.loveStories.map((s) => ({
      key: s.id,
      title: s.title,
      date: s.date,
      body: s.body,
    })),
    giftAccounts: invitation.giftAccounts.map((acc) => ({
      key: acc.id,
      type: acc.type,
      provider: acc.provider,
      accountName: acc.accountName,
      accountNumber: acc.accountNumber,
      qrUrl: acc.qrUrl,
    })),
  };

  const parsedStep = step ? Number.parseInt(step, 10) : 1;

  return (
    <InvitationBuilder
      initialData={initialData}
      themes={themes.map((t) => ({
        id: t.id,
        slug: t.slug,
        name: t.name,
        description: t.description,
        previewImage: t.previewImage,
        isPremium: t.isPremium,
      }))}
      packages={packages.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        price: p.price,
        durationMonths: p.durationMonths,
        maxPhotos: p.maxPhotos,
      }))}
      paymentAccounts={site.paymentAccounts}
      initialStep={Number.isNaN(parsedStep) ? 1 : parsedStep}
    />
  );
}
