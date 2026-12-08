"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { db } from "@/server/db";
import { requireUser } from "@/server/auth";
import { changePasswordSchema, profileSchema } from "@/lib/validations";
import { sanitizeText } from "@/lib/sanitize";

export async function updateProfileAction(rawInput: { name: string }) {
  const user = await requireUser();
  const parsed = profileSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Nama tidak valid.",
    };
  }

  const cleanName = sanitizeText(parsed.data.name, 80);
  await db.user.update({
    where: { id: user.id },
    data: { name: cleanName },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/akun");
  return { ok: true, name: cleanName };
}

export async function changePasswordAction(rawInput: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}) {
  const user = await requireUser();
  const parsed = changePasswordSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Input kata sandi tidak valid.",
    };
  }

  const record = await db.user.findUnique({
    where: { id: user.id },
    select: { passwordHash: true },
  });

  if (!record) {
    return { ok: false, error: "Akun tidak ditemukan." };
  }

  const matches = await bcrypt.compare(
    parsed.data.currentPassword,
    record.passwordHash
  );
  if (!matches) {
    return { ok: false, error: "Kata sandi saat ini tidak sesuai." };
  }

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
  await db.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  return { ok: true };
}
