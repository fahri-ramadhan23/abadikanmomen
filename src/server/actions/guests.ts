"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/server/db";
import { requireUser } from "@/server/auth";
import { guestSchema } from "@/lib/validations";
import { normalizeWaPhone } from "@/lib/constants";
import { sanitizeText } from "@/lib/sanitize";
import { parseGuestCsv } from "@/lib/csv";

async function assertInvitationAccess(
  invitationId: string,
  userId: string,
  role: "ADMIN" | "USER"
) {
  return db.invitation.findFirst({
    where: role === "ADMIN" ? { id: invitationId } : { id: invitationId, userId },
    select: { id: true, slug: true },
  });
}

export async function addGuestAction(
  invitationId: string,
  rawInput: { name: string; phone?: string }
) {
  const user = await requireUser();
  const inv = await assertInvitationAccess(invitationId, user.id, user.role);
  if (!inv) {
    return { ok: false, error: "Undangan tidak ditemukan." };
  }

  const parsed = guestSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data tamu tidak valid.",
    };
  }

  const cleanName = sanitizeText(parsed.data.name, 100);
  const cleanPhone = parsed.data.phone
    ? normalizeWaPhone(parsed.data.phone).slice(0, 20)
    : null;

  const created = await db.guest.create({
    data: {
      invitationId: inv.id,
      name: cleanName,
      phone: cleanPhone || null,
    },
  });

  revalidatePath(`/dashboard/undangan/${inv.id}/tamu`);
  revalidatePath("/dashboard");

  return {
    ok: true,
    guest: {
      id: created.id,
      name: created.name,
      phone: created.phone ?? "",
      sentAt: null,
    },
  };
}

export async function importGuestsCsvAction(
  invitationId: string,
  csvContent: string
) {
  const user = await requireUser();
  const inv = await assertInvitationAccess(invitationId, user.id, user.role);
  if (!inv) {
    return { ok: false, error: "Undangan tidak ditemukan." };
  }

  if (csvContent.length > 512 * 1024) {
    return { ok: false, error: "Ukuran berkas CSV terlalu besar (maks. 512 KB)." };
  }

  const rows = parseGuestCsv(csvContent, 500);
  if (rows.length === 0) {
    return {
      ok: false,
      error:
        "Tidak ditemukan baris nama tamu yang valid. Pastikan kolom pertama berisi nama tamu.",
    };
  }

  await db.guest.createMany({
    data: rows.map((row) => ({
      invitationId: inv.id,
      name: row.name,
      phone: row.phone || null,
    })),
  });

  revalidatePath(`/dashboard/undangan/${inv.id}/tamu`);
  revalidatePath("/dashboard");

  return { ok: true, importedCount: rows.length };
}

export async function deleteGuestAction(
  invitationId: string,
  guestId: string
) {
  const user = await requireUser();
  const inv = await assertInvitationAccess(invitationId, user.id, user.role);
  if (!inv) {
    return { ok: false, error: "Undangan tidak ditemukan." };
  }

  await db.guest.deleteMany({
    where: {
      id: guestId,
      invitationId: inv.id,
    },
  });

  revalidatePath(`/dashboard/undangan/${inv.id}/tamu`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function markGuestSentAction(
  invitationId: string,
  guestId: string,
  sent: boolean
) {
  const user = await requireUser();
  const inv = await assertInvitationAccess(invitationId, user.id, user.role);
  if (!inv) {
    return { ok: false, error: "Undangan tidak ditemukan." };
  }

  const now = sent ? new Date() : null;
  await db.guest.updateMany({
    where: {
      id: guestId,
      invitationId: inv.id,
    },
    data: {
      sentAt: now,
    },
  });

  revalidatePath(`/dashboard/undangan/${inv.id}/tamu`);
  return { ok: true, sentAt: now ? now.toISOString() : null };
}

export async function deleteWishByOwnerAction(
  invitationId: string,
  wishId: string
) {
  const user = await requireUser();
  const inv = await assertInvitationAccess(invitationId, user.id, user.role);
  if (!inv) {
    return { ok: false, error: "Undangan tidak ditemukan." };
  }

  await db.wish.deleteMany({
    where: {
      id: wishId,
      invitationId: inv.id,
    },
  });

  revalidatePath(`/dashboard/undangan/${inv.id}/rsvp`);
  revalidatePath(`/${inv.slug}`);
  return { ok: true };
}
