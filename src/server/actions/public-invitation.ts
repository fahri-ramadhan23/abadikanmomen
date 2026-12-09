"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { db } from "@/server/db";
import { rsvpSchema, wishSchema } from "@/lib/validations";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import { sanitizeMultiline, sanitizeText } from "@/lib/sanitize";

export async function submitPublicRsvpAction(rawInput: {
  invitationId: string;
  guestName: string;
  status: "HADIR" | "TIDAK_HADIR";
  guestCount: number;
}) {
  const parsed = rsvpSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data konfirmasi belum lengkap.",
    };
  }

  const hdrs = await headers();
  const ip = extractClientIp(hdrs);
  const limit = checkRateLimit(
    `rsvp:${ip}:${parsed.data.invitationId}`,
    6,
    15 * 60 * 1000
  );
  if (!limit.allowed) {
    return {
      ok: false,
      error: "Anda baru saja mengirim konfirmasi. Silakan tunggu beberapa saat.",
    };
  }

  const inv = await db.invitation.findUnique({
    where: { id: parsed.data.invitationId },
    select: { id: true, slug: true, status: true, expiresAt: true },
  });

  if (!inv || inv.status === "KEDALUWARSA") {
    return { ok: false, error: "Undangan sudah tidak menerima konfirmasi." };
  }

  if (inv.expiresAt && inv.expiresAt < new Date()) {
    return { ok: false, error: "Masa aktif undangan telah berakhir." };
  }

  const guestName = sanitizeText(parsed.data.guestName, 100);
  const count =
    parsed.data.status === "HADIR" ? parsed.data.guestCount : 0;

  await db.rsvp.create({
    data: {
      invitationId: inv.id,
      guestName,
      status: parsed.data.status,
      guestCount: count,
    },
  });

  revalidatePath(`/${inv.slug}`);
  revalidatePath(`/dashboard/undangan/${inv.id}/rsvp`);

  return { ok: true };
}

export async function submitPublicWishAction(rawInput: {
  invitationId: string;
  name: string;
  message: string;
}) {
  const parsed = wishSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Ucapan belum lengkap.",
    };
  }

  const hdrs = await headers();
  const ip = extractClientIp(hdrs);
  const limit = checkRateLimit(
    `wish:${ip}:${parsed.data.invitationId}`,
    6,
    15 * 60 * 1000
  );
  if (!limit.allowed) {
    return {
      ok: false,
      error: "Terlalu banyak kiriman ucapan. Silakan tunggu beberapa menit.",
    };
  }

  const inv = await db.invitation.findUnique({
    where: { id: parsed.data.invitationId },
    select: { id: true, slug: true, status: true, expiresAt: true },
  });

  if (!inv || inv.status === "KEDALUWARSA") {
    return { ok: false, error: "Undangan sudah tidak menerima ucapan." };
  }

  if (inv.expiresAt && inv.expiresAt < new Date()) {
    return { ok: false, error: "Masa aktif undangan telah berakhir." };
  }

  const created = await db.wish.create({
    data: {
      invitationId: inv.id,
      name: sanitizeText(parsed.data.name, 100),
      message: sanitizeMultiline(parsed.data.message, 500),
    },
  });

  revalidatePath(`/${inv.slug}`);
  revalidatePath(`/dashboard/undangan/${inv.id}/rsvp`);

  return {
    ok: true,
    wish: {
      id: created.id,
      name: created.name,
      message: created.message,
      createdAt: created.createdAt.toISOString(),
    },
  };
}

export async function submitGameScoreAction(rawInput: {
  invitationId: string;
  guestName: string;
  gameType: "QUIZ" | "BOUQUET" | "MEMORY";
  score: number;
}) {
  const cleanName = sanitizeText(rawInput.guestName ?? "", 80);
  if (cleanName.length < 2) {
    return { ok: false, error: "Tuliskan nama Anda minimal 2 karakter." };
  }

  const gameType: "QUIZ" | "BOUQUET" | "MEMORY" =
    rawInput.gameType === "BOUQUET"
      ? "BOUQUET"
      : rawInput.gameType === "MEMORY"
        ? "MEMORY"
        : "QUIZ";
  const clampedScore = Math.max(
    0,
    Math.min(500, Math.round(Number(rawInput.score) || 0))
  );

  const hdrs = await headers();
  const ip = extractClientIp(hdrs);
  const limit = checkRateLimit(
    `game:${ip}:${rawInput.invitationId}`,
    12,
    15 * 60 * 1000
  );
  if (!limit.allowed) {
    return {
      ok: false,
      error: "Skor baru saja dikirim. Tunggu sebentar sebelum kirim ulang.",
    };
  }

  const inv = await db.invitation.findUnique({
    where: { id: rawInput.invitationId },
    select: { id: true, slug: true, status: true, enableGame: true },
  });

  if (!inv || !inv.enableGame || inv.status === "KEDALUWARSA") {
    return { ok: false, error: "Permainan tidak aktif pada undangan ini." };
  }

  const saved = await db.gameScore.create({
    data: {
      invitationId: inv.id,
      guestName: cleanName,
      gameType,
      score: clampedScore,
    },
  });

  revalidatePath(`/${inv.slug}`);

  return {
    ok: true,
    entry: {
      id: saved.id,
      guestName: saved.guestName,
      gameType,
      score: saved.score,
      createdAt: saved.createdAt.toISOString(),
    },
  };
}
