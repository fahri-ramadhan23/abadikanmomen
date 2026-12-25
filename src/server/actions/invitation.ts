"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/server/db";
import { requireUser } from "@/server/auth";
import {
  DEFAULT_PACKAGES,
  DEFAULT_THEMES,
  SALUTATION_PRESETS,
  buildWhatsAppUrl,
} from "@/lib/constants";
import {
  COLOR_PALETTES,
  THEME_DEFAULT_PALETTE,
  getDefaultQuizQuestions,
  type QuizQuestionItem,
} from "@/lib/palettes";
import {
  coupleStepSchema,
  eventItemSchema,
  giftAccountItemSchema,
  loveStoryItemSchema,
  settingsStepSchema,
} from "@/lib/validations";
import {
  sanitizeMultiline,
  sanitizeText,
  sanitizeUrl,
} from "@/lib/sanitize";
import { getPublicSiteConfig } from "@/server/queries/public";
import { formatRupiah } from "@/lib/utils";

async function ensureCatalogExists() {
  const [themeCount, packageCount] = await Promise.all([
    db.theme.count(),
    db.package.count(),
  ]);

  if (themeCount < DEFAULT_THEMES.length) {
    for (const theme of DEFAULT_THEMES) {
      await db.theme.upsert({
        where: { slug: theme.slug },
        update: {},
        create: { ...theme, isActive: true },
      });
    }
  }

  if (packageCount === 0) {
    for (const pkg of DEFAULT_PACKAGES) {
      await db.package.upsert({
        where: { slug: pkg.slug },
        update: {},
        create: { ...pkg, isActive: true },
      });
    }
  }
}

async function getOwnedInvitation(
  invitationId: string,
  userId: string,
  role: "ADMIN" | "USER"
) {
  return db.invitation.findFirst({
    where: role === "ADMIN" ? { id: invitationId } : { id: invitationId, userId },
    include: {
      package: true,
      theme: true,
    },
  });
}

export async function createDraftInvitationAction(input: {
  themeSlugOrId: string;
  packageSlugOrId?: string;
  colorPalette?: string;
}) {
  const user = await requireUser();
  await ensureCatalogExists();

  const theme = await db.theme.findFirst({
    where: {
      isActive: true,
      OR: [{ id: input.themeSlugOrId }, { slug: input.themeSlugOrId }],
    },
  });

  if (!theme) {
    return { ok: false, error: "Tema pilihan tidak ditemukan." };
  }

  const validPalette =
    COLOR_PALETTES.find((p) => p.id === input.colorPalette)?.id ??
    THEME_DEFAULT_PALETTE[theme.slug] ??
    "klasik-emas";

  const pkg = input.packageSlugOrId
    ? await db.package.findFirst({
        where: {
          isActive: true,
          OR: [{ id: input.packageSlugOrId }, { slug: input.packageSlugOrId }],
        },
      })
    : await db.package.findFirst({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      });

  const suffix = crypto.randomBytes(3).toString("hex");
  const slug = `momen-${suffix}`;

  const defaultEventDate = new Date();
  defaultEventDate.setDate(defaultEventDate.getDate() + 45);
  defaultEventDate.setHours(8, 0, 0, 0);

  const created = await db.invitation.create({
    data: {
      userId: user.id,
      themeId: theme.id,
      packageId: pkg?.id ?? null,
      slug,
      status: "DRAFT",
      salutation: "ISLAMI",
      openingText: SALUTATION_PRESETS.ISLAMI.openings[0],
      closingText: SALUTATION_PRESETS.ISLAMI.closings[0],
      musicUrl: "/audio/embun-pagi.wav",
      colorPalette: validPalette,
      enableGame: true,
      quizQuestions: JSON.parse(JSON.stringify(getDefaultQuizQuestions())),
      events: {
        create: [
          {
            type: "AKAD",
            date: defaultEventDate,
            startTime: "08.00 WIB",
            endTime: "10.00 WIB",
            venueName: "",
            address: "",
          },
          {
            type: "RESEPSI",
            date: defaultEventDate,
            startTime: "11.00 WIB",
            endTime: "14.00 WIB",
            venueName: "",
            address: "",
          },
        ],
      },
    },
  });

  revalidatePath("/dashboard");
  return { ok: true, id: created.id };
}

export async function saveStepThemeAction(
  invitationId: string,
  themeId: string,
  packageId?: string,
  colorPalette?: string
) {
  const user = await requireUser();
  const owned = await getOwnedInvitation(invitationId, user.id, user.role);
  if (!owned) {
    return { ok: false, error: "Undangan tidak ditemukan." };
  }

  const theme = await db.theme.findFirst({
    where: { id: themeId, isActive: true },
  });
  if (!theme) {
    return { ok: false, error: "Tema tidak tersedia." };
  }

  let validPackageId = owned.packageId;
  if (packageId) {
    const pkg = await db.package.findFirst({
      where: { id: packageId, isActive: true },
    });
    if (pkg) validPackageId = pkg.id;
  }

  const resolvedPalette =
    colorPalette === "default"
      ? "default"
      : COLOR_PALETTES.find((p) => p.id === colorPalette)?.id ??
        owned.colorPalette;

  await db.invitation.update({
    where: { id: owned.id },
    data: {
      themeId: theme.id,
      packageId: validPackageId,
      colorPalette: resolvedPalette,
    },
  });

  revalidatePath(`/dashboard/undangan/${owned.id}`);
  revalidatePath(`/${owned.slug}`);
  return { ok: true };
}

export async function saveStepCoupleAction(
  invitationId: string,
  rawInput: z.infer<typeof coupleStepSchema>
) {
  const user = await requireUser();
  const owned = await getOwnedInvitation(invitationId, user.id, user.role);
  if (!owned) {
    return { ok: false, error: "Undangan tidak ditemukan." };
  }

  // Allow partial draft saves even before both names are finalized
  const partialSchema = coupleStepSchema.partial();
  const parsed = partialSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data mempelai belum valid.",
    };
  }

  const data = parsed.data;

  await db.invitation.update({
    where: { id: owned.id },
    data: {
      groomName: sanitizeText(data.groomName ?? "", 120),
      groomNick: sanitizeText(data.groomNick ?? "", 40),
      groomParents: sanitizeText(data.groomParents ?? "", 200),
      groomBio: sanitizeText(data.groomBio ?? "", 300) || null,
      groomPhoto: sanitizeUrl(data.groomPhoto),
      brideName: sanitizeText(data.brideName ?? "", 120),
      brideNick: sanitizeText(data.brideNick ?? "", 40),
      brideParents: sanitizeText(data.brideParents ?? "", 200),
      brideBio: sanitizeText(data.brideBio ?? "", 300) || null,
      bridePhoto: sanitizeUrl(data.bridePhoto),
    },
  });

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/undangan/${owned.id}`);
  revalidatePath(`/${owned.slug}`);
  return { ok: true };
}

export async function saveStepEventsAction(
  invitationId: string,
  rawEvents: Array<{
    type: "AKAD" | "RESEPSI";
    enabled?: boolean;
    date: string;
    startTime: string;
    endTime?: string;
    venueName: string;
    address: string;
    mapsUrl?: string;
  }>,
  extras?: {
    dressCode?: string;
    liveStreamUrl?: string;
  }
) {
  const user = await requireUser();
  const owned = await getOwnedInvitation(invitationId, user.id, user.role);
  if (!owned) {
    return { ok: false, error: "Undangan tidak ditemukan." };
  }

  const activeItems = rawEvents.filter((ev) => ev.enabled !== false);
  const toCreate: Array<{
    invitationId: string;
    type: "AKAD" | "RESEPSI";
    date: Date;
    startTime: string;
    endTime: string | null;
    venueName: string;
    address: string;
    mapsUrl: string | null;
  }> = [];

  for (const item of activeItems) {
    const parsedDate = item.date ? new Date(item.date) : new Date();
    const safeDate = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;
    const check = eventItemSchema.partial().safeParse(item);
    if (!check.success) {
      return {
        ok: false,
        error: check.error.issues[0]?.message ?? "Data jadwal acara tidak valid.",
      };
    }

    toCreate.push({
      invitationId: owned.id,
      type: item.type === "RESEPSI" ? "RESEPSI" : "AKAD",
      date: safeDate,
      startTime: sanitizeText(item.startTime || "08.00 WIB", 40),
      endTime: sanitizeText(item.endTime ?? "", 40) || null,
      venueName: sanitizeText(item.venueName ?? "", 120),
      address: sanitizeMultiline(item.address ?? "", 300),
      mapsUrl: sanitizeUrl(item.mapsUrl),
    });
  }

  await db.$transaction([
    db.event.deleteMany({ where: { invitationId: owned.id } }),
    ...(toCreate.length > 0
      ? [db.event.createMany({ data: toCreate })]
      : []),
    ...(extras
      ? [
          db.invitation.update({
            where: { id: owned.id },
            data: {
              dressCode: sanitizeText(extras.dressCode ?? "", 160) || null,
              liveStreamUrl: sanitizeUrl(extras.liveStreamUrl),
            },
          }),
        ]
      : []),
  ]);

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/undangan/${owned.id}`);
  revalidatePath(`/${owned.slug}`);
  return { ok: true };
}

export async function saveStepGalleryAction(
  invitationId: string,
  photos: Array<{ url: string; caption?: string }>
) {
  const user = await requireUser();
  const owned = await getOwnedInvitation(invitationId, user.id, user.role);
  if (!owned) {
    return { ok: false, error: "Undangan tidak ditemukan." };
  }

  const maxPhotos = owned.package?.maxPhotos ?? 6;
  if (photos.length > maxPhotos) {
    return {
      ok: false,
      error: `Batas galeri paket Anda adalah maksimal ${maxPhotos} foto.`,
    };
  }

  const cleanPhotos = photos
    .map((photo, index) => {
      const safeUrl = sanitizeUrl(photo.url);
      if (!safeUrl) return null;
      return {
        invitationId: owned.id,
        url: safeUrl,
        caption: sanitizeText(photo.caption ?? "", 120) || null,
        order: index,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  await db.$transaction([
    db.galleryPhoto.deleteMany({ where: { invitationId: owned.id } }),
    ...(cleanPhotos.length > 0
      ? [db.galleryPhoto.createMany({ data: cleanPhotos })]
      : []),
  ]);

  revalidatePath(`/dashboard/undangan/${owned.id}`);
  revalidatePath(`/${owned.slug}`);
  return { ok: true };
}

export async function saveStepLoveStoryAction(
  invitationId: string,
  stories: Array<{ title: string; date: string; body: string }>,
  gameConfig?: {
    enableGame: boolean;
    quizQuestions: QuizQuestionItem[];
  }
) {
  const user = await requireUser();
  const owned = await getOwnedInvitation(invitationId, user.id, user.role);
  if (!owned) {
    return { ok: false, error: "Undangan tidak ditemukan." };
  }

  const nonEmpty = stories
    .filter((s) => s.title.trim() || s.body.trim())
    .slice(0, 10);

  const cleanStories: Array<{
    invitationId: string;
    title: string;
    date: string;
    body: string;
    order: number;
  }> = [];

  for (const [idx, item] of nonEmpty.entries()) {
    const parsed = loveStoryItemSchema.safeParse(item);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Cerita cinta belum lengkap.",
      };
    }
    cleanStories.push({
      invitationId: owned.id,
      title: sanitizeText(parsed.data.title, 100),
      date: sanitizeText(parsed.data.date, 60),
      body: sanitizeMultiline(parsed.data.body, 600),
      order: idx,
    });
  }

  const cleanQuiz = (gameConfig?.quizQuestions ?? [])
    .filter((q) => q.question.trim())
    .slice(0, 6)
    .map((q) => ({
      question: sanitizeText(q.question, 160),
      options: [
        sanitizeText(q.options[0] || "Pilihan A", 90),
        sanitizeText(q.options[1] || "Pilihan B", 90),
        sanitizeText(q.options[2] || "Pilihan C", 90),
      ] as [string, string, string],
      answerIndex: Math.max(0, Math.min(2, Number(q.answerIndex) || 0)),
    }));

  await db.$transaction([
    db.loveStory.deleteMany({ where: { invitationId: owned.id } }),
    ...(cleanStories.length > 0
      ? [db.loveStory.createMany({ data: cleanStories })]
      : []),
    ...(gameConfig
      ? [
          db.invitation.update({
            where: { id: owned.id },
            data: {
              enableGame: Boolean(gameConfig.enableGame),
              quizQuestions: JSON.parse(JSON.stringify(cleanQuiz)),
            },
          }),
        ]
      : []),
  ]);

  revalidatePath(`/dashboard/undangan/${owned.id}`);
  revalidatePath(`/${owned.slug}`);
  return { ok: true };
}

export async function saveStepGiftsAction(
  invitationId: string,
  accounts: Array<{
    type: "BANK" | "EWALLET";
    provider: string;
    accountName: string;
    accountNumber: string;
    qrUrl?: string | null;
  }>
) {
  const user = await requireUser();
  const owned = await getOwnedInvitation(invitationId, user.id, user.role);
  if (!owned) {
    return { ok: false, error: "Undangan tidak ditemukan." };
  }

  const nonEmpty = accounts
    .filter((acc) => acc.provider.trim() || acc.accountNumber.trim())
    .slice(0, 8);

  const cleanAccounts: Array<{
    invitationId: string;
    type: "BANK" | "EWALLET";
    provider: string;
    accountName: string;
    accountNumber: string;
    qrUrl: string | null;
  }> = [];

  for (const item of nonEmpty) {
    const parsed = giftAccountItemSchema.safeParse(item);
    if (!parsed.success) {
      return {
        ok: false,
        error:
          parsed.error.issues[0]?.message ?? "Data rekening amplop belum lengkap.",
      };
    }
    cleanAccounts.push({
      invitationId: owned.id,
      type: parsed.data.type,
      provider: sanitizeText(parsed.data.provider, 60),
      accountName: sanitizeText(parsed.data.accountName, 100),
      accountNumber: sanitizeText(parsed.data.accountNumber, 240),
      qrUrl: sanitizeUrl(parsed.data.qrUrl),
    });
  }

  await db.$transaction([
    db.giftAccount.deleteMany({ where: { invitationId: owned.id } }),
    ...(cleanAccounts.length > 0
      ? [db.giftAccount.createMany({ data: cleanAccounts })]
      : []),
  ]);

  revalidatePath(`/dashboard/undangan/${owned.id}`);
  revalidatePath(`/${owned.slug}`);
  return { ok: true };
}

export async function saveStepMusicAction(
  invitationId: string,
  musicUrl: string | null
) {
  const user = await requireUser();
  const owned = await getOwnedInvitation(invitationId, user.id, user.role);
  if (!owned) {
    return { ok: false, error: "Undangan tidak ditemukan." };
  }

  await db.invitation.update({
    where: { id: owned.id },
    data: {
      musicUrl: sanitizeUrl(musicUrl),
    },
  });

  revalidatePath(`/dashboard/undangan/${owned.id}`);
  revalidatePath(`/${owned.slug}`);
  return { ok: true };
}

export async function saveStepSettingsAction(
  invitationId: string,
  rawInput: z.infer<typeof settingsStepSchema>
) {
  const user = await requireUser();
  const owned = await getOwnedInvitation(invitationId, user.id, user.role);
  if (!owned) {
    return { ok: false, error: "Undangan tidak ditemukan." };
  }

  const parsed = settingsStepSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Pengaturan belum valid.",
    };
  }

  const conflict = await db.invitation.findFirst({
    where: {
      slug: parsed.data.slug,
      id: { not: owned.id },
    },
    select: { id: true },
  });

  if (conflict) {
    return {
      ok: false,
      error: "Slug tautan tersebut sudah dipakai undangan lain.",
    };
  }

  const previousSlug = owned.slug;

  await db.invitation.update({
    where: { id: owned.id },
    data: {
      slug: parsed.data.slug,
      salutation: parsed.data.salutation,
      openingText: sanitizeMultiline(parsed.data.openingText, 1000),
      closingText: sanitizeMultiline(parsed.data.closingText, 1000),
    },
  });

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/undangan/${owned.id}`);
  revalidatePath(`/${previousSlug}`);
  revalidatePath(`/${parsed.data.slug}`);
  return { ok: true, slug: parsed.data.slug };
}

export async function submitOrderForInvitationAction(
  invitationId: string,
  packageId: string
) {
  const user = await requireUser();
  const owned = await getOwnedInvitation(invitationId, user.id, user.role);
  if (!owned) {
    return { ok: false, error: "Undangan tidak ditemukan." };
  }

  const pkg = await db.package.findFirst({
    where: { id: packageId, isActive: true },
  });

  if (!pkg) {
    return { ok: false, error: "Paket tidak tersedia." };
  }

  const existingPending = await db.order.findFirst({
    where: {
      invitationId: owned.id,
      userId: owned.userId,
      status: "PENDING",
    },
  });

  const order = existingPending
    ? await db.order.update({
        where: { id: existingPending.id },
        data: {
          packageId: pkg.id,
          amount: pkg.price,
        },
      })
    : await db.order.create({
        data: {
          userId: owned.userId,
          invitationId: owned.id,
          packageId: pkg.id,
          amount: pkg.price,
          status: "PENDING",
        },
      });

  await db.invitation.update({
    where: { id: owned.id },
    data: {
      packageId: pkg.id,
      ...(owned.status === "DRAFT" ? { status: "MENUNGGU_PEMBAYARAN" } : {}),
    },
  });

  const site = await getPublicSiteConfig();
  const coupleLabel =
    owned.groomNick && owned.brideNick
      ? `${owned.groomNick} & ${owned.brideNick}`
      : owned.slug;

  const waUrl = buildWhatsAppUrl(
    `Halo ${site.brandName}, saya ingin mengonfirmasi pesanan aktivasi undangan *${coupleLabel}* (slug: ${owned.slug}) untuk Paket *${pkg.name}* sebesar ${formatRupiah(pkg.price)}. ID Pesanan: ${order.id.slice(-8).toUpperCase()}.`,
    site.waNumber
  );

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/pesanan");
  revalidatePath(`/dashboard/undangan/${owned.id}`);

  return {
    ok: true,
    orderId: order.id,
    waUrl,
  };
}

export async function deleteDraftInvitationAction(invitationId: string) {
  const user = await requireUser();
  const owned = await getOwnedInvitation(invitationId, user.id, user.role);
  if (!owned) {
    return { ok: false, error: "Undangan tidak ditemukan." };
  }

  if (owned.status === "AKTIF") {
    return {
      ok: false,
      error: "Undangan yang sedang aktif tidak dapat dihapus langsung.",
    };
  }

  await db.invitation.delete({
    where: { id: owned.id },
  });

  revalidatePath("/dashboard");
  return { ok: true };
}
