"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/server/db";
import { requireAdmin } from "@/server/auth";
import { adminPackageSchema, adminThemeSchema } from "@/lib/validations";
import { normalizeWaPhone } from "@/lib/constants";
import {
  sanitizeMultiline,
  sanitizeText,
  sanitizeUrl,
} from "@/lib/sanitize";

export async function toggleUserActiveAction(
  targetUserId: string,
  nextActive: boolean
) {
  const admin = await requireAdmin();
  if (targetUserId === admin.id && !nextActive) {
    return {
      ok: false,
      error: "Anda tidak dapat menonaktifkan akun administrator Anda sendiri.",
    };
  }

  await db.user.update({
    where: { id: targetUserId },
    data: { isActive: nextActive },
  });

  revalidatePath("/admin/user");
  return { ok: true };
}

export async function resetUserPasswordAction(
  targetUserId: string,
  newPassword: string
) {
  await requireAdmin();
  const trimmed = newPassword.trim();
  if (trimmed.length < 8 || trimmed.length > 100) {
    return {
      ok: false,
      error: "Kata sandi baru harus terdiri dari 8 hingga 100 karakter.",
    };
  }

  const passwordHash = await bcrypt.hash(trimmed, 12);
  await db.user.update({
    where: { id: targetUserId },
    data: { passwordHash },
  });

  revalidatePath("/admin/user");
  return { ok: true };
}

export async function markOrderPaidAction(input: {
  orderId: string;
  paymentMethod: string;
  note?: string;
}) {
  await requireAdmin();

  const order = await db.order.findUnique({
    where: { id: input.orderId },
    include: {
      package: true,
      invitation: true,
    },
  });

  if (!order) {
    return { ok: false, error: "Pesanan tidak ditemukan." };
  }

  const now = new Date();
  const baseDate =
    order.invitation.expiresAt && order.invitation.expiresAt > now
      ? new Date(order.invitation.expiresAt)
      : new Date(now);
  baseDate.setMonth(baseDate.getMonth() + order.package.durationMonths);

  const cleanMethod =
    sanitizeText(input.paymentMethod || "Transfer Bank Manual", 60) ||
    "Transfer Bank Manual";
  const cleanNote = sanitizeMultiline(input.note ?? "", 300) || null;

  await db.$transaction([
    db.order.update({
      where: { id: order.id },
      data: {
        status: "PAID",
        paidAt: now,
        paymentMethod: cleanMethod,
        note: cleanNote,
      },
    }),
    db.invitation.update({
      where: { id: order.invitationId },
      data: {
        status: "AKTIF",
        packageId: order.packageId,
        expiresAt: baseDate,
      },
    }),
  ]);

  revalidatePath("/admin");
  revalidatePath("/admin/pesanan");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/pesanan");
  revalidatePath(`/${order.invitation.slug}`);

  return { ok: true };
}

export async function cancelOrderAction(input: {
  orderId: string;
  note?: string;
}) {
  await requireAdmin();

  const order = await db.order.findUnique({
    where: { id: input.orderId },
    include: { invitation: true },
  });

  if (!order) {
    return { ok: false, error: "Pesanan tidak ditemukan." };
  }

  await db.$transaction([
    db.order.update({
      where: { id: order.id },
      data: {
        status: "CANCELLED",
        note: sanitizeMultiline(input.note ?? "", 300) || null,
      },
    }),
    ...(order.invitation.status === "MENUNGGU_PEMBAYARAN"
      ? [
          db.invitation.update({
            where: { id: order.invitationId },
            data: { status: "DRAFT" },
          }),
        ]
      : []),
  ]);

  revalidatePath("/admin");
  revalidatePath("/admin/pesanan");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/pesanan");

  return { ok: true };
}

export async function upsertPackageAction(
  rawInput: z.infer<typeof adminPackageSchema>
) {
  await requireAdmin();
  const parsed = adminPackageSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data paket belum valid.",
    };
  }

  const features = parsed.data.featuresText
    .split("\n")
    .map((line) => sanitizeText(line, 140))
    .filter(Boolean);

  if (features.length === 0) {
    return { ok: false, error: "Masukkan minimal satu baris fitur paket." };
  }

  const payload = {
    name: sanitizeText(parsed.data.name, 60),
    slug: parsed.data.slug.replace(/[^a-z0-9-]/g, "-"),
    description: sanitizeText(parsed.data.description, 240),
    price: parsed.data.price,
    durationMonths: parsed.data.durationMonths,
    maxPhotos: parsed.data.maxPhotos,
    features,
    hasMusic: parsed.data.hasMusic,
    hasWishes: parsed.data.hasWishes,
    hasDigitalGift: parsed.data.hasDigitalGift,
    hasLoveStory: parsed.data.hasLoveStory,
    removeWatermark: parsed.data.removeWatermark,
    customSlug: parsed.data.customSlug,
    allThemes: parsed.data.allThemes,
    isPopular: parsed.data.isPopular,
    isActive: parsed.data.isActive,
    sortOrder: parsed.data.sortOrder,
  };

  if (parsed.data.id) {
    await db.package.update({
      where: { id: parsed.data.id },
      data: payload,
    });
  } else {
    await db.package.create({
      data: payload,
    });
  }

  revalidatePath("/");
  revalidatePath("/harga");
  revalidatePath("/admin/paket");
  return { ok: true };
}

export async function togglePackageActiveAction(
  packageId: string,
  nextActive: boolean
) {
  await requireAdmin();
  await db.package.update({
    where: { id: packageId },
    data: { isActive: nextActive },
  });

  revalidatePath("/");
  revalidatePath("/harga");
  revalidatePath("/admin/paket");
  return { ok: true };
}

export async function updateThemeAction(
  rawInput: z.infer<typeof adminThemeSchema>
) {
  await requireAdmin();
  const parsed = adminThemeSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data tema belum valid.",
    };
  }

  const safePreview = sanitizeUrl(parsed.data.previewImage);
  if (!safePreview) {
    return { ok: false, error: "URL gambar pratinjau tidak valid." };
  }

  await db.theme.update({
    where: { id: parsed.data.id },
    data: {
      name: sanitizeText(parsed.data.name, 80),
      description: sanitizeMultiline(parsed.data.description, 300),
      previewImage: safePreview,
      accentColor: parsed.data.accentColor,
      isPremium: parsed.data.isPremium,
      isActive: parsed.data.isActive,
      sortOrder: parsed.data.sortOrder,
    },
  });

  revalidatePath("/");
  revalidatePath("/tema");
  revalidatePath("/admin/tema");
  return { ok: true };
}

export async function updateSiteSettingsAction(input: {
  brandName: string;
  waNumber: string;
  paymentAccounts: string;
}) {
  await requireAdmin();

  const brandName = sanitizeText(input.brandName, 60);
  const waNumber = normalizeWaPhone(input.waNumber);
  const paymentAccounts = sanitizeMultiline(input.paymentAccounts, 400);

  if (brandName.length < 2 || waNumber.length < 9) {
    return {
      ok: false,
      error: "Nama brand dan nomor WhatsApp wajib diisi dengan benar.",
    };
  }

  const entries: Array<[string, string]> = [
    ["brandName", brandName],
    ["waNumber", waNumber],
    ["paymentAccounts", paymentAccounts],
  ];

  for (const [key, value] of entries) {
    await db.siteSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin");
  return { ok: true };
}
