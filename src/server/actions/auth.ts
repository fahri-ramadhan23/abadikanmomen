"use server";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { AuthError } from "next-auth";
import { db } from "@/server/db";
import { signIn, signOut } from "@/server/auth";
import {
  loginSchema,
  registerSchema,
  type LoginInput,
  type RegisterInput,
} from "@/lib/validations";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import { sanitizeText } from "@/lib/sanitize";

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  redirectTo?: string;
}

export async function loginAction(
  rawInput: LoginInput
): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data login tidak valid.",
    };
  }

  const hdrs = await headers();
  const ip = extractClientIp(hdrs);
  const ipLimit = checkRateLimit(`login-ip:${ip}`, 12, 10 * 60 * 1000);
  if (!ipLimit.allowed) {
    return {
      ok: false,
      error: "Terlalu banyak percobaan masuk. Silakan tunggu beberapa menit.",
    };
  }

  const { email, password } = parsed.data;

  try {
    const existing = await db.user.findUnique({
      where: { email },
      select: { id: true, role: true, isActive: true },
    });

    if (existing && !existing.isActive) {
      return {
        ok: false,
        error:
          "Akun Anda sedang dinonaktifkan. Silakan hubungi admin melalui WhatsApp.",
      };
    }

    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    return {
      ok: true,
      redirectTo: existing?.role === "ADMIN" ? "/admin" : "/dashboard",
    };
  } catch (err) {
    if (err instanceof AuthError) {
      return {
        ok: false,
        error: "Email atau kata sandi belum sesuai.",
      };
    }
    return {
      ok: false,
      error: "Gagal menghubungkan ke server. Pastikan layanan basis data aktif.",
    };
  }
}

export async function registerAction(
  rawInput: RegisterInput
): Promise<AuthActionResult> {
  const parsed = registerSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data pendaftaran tidak valid.",
    };
  }

  const hdrs = await headers();
  const ip = extractClientIp(hdrs);
  const ipLimit = checkRateLimit(`register-ip:${ip}`, 6, 15 * 60 * 1000);
  if (!ipLimit.allowed) {
    return {
      ok: false,
      error: "Terlalu banyak permintaan pendaftaran. Coba kembali beberapa saat lagi.",
    };
  }

  const name = sanitizeText(parsed.data.name, 80);
  const email = parsed.data.email;

  try {
    const existing = await db.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      return {
        ok: false,
        error: "Alamat email tersebut sudah terdaftar. Silakan masuk.",
      };
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);

    await db.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "USER",
        isActive: true,
      },
    });

    await signIn("credentials", {
      email,
      password: parsed.data.password,
      redirect: false,
    });

    return {
      ok: true,
      redirectTo: "/dashboard",
    };
  } catch {
    return {
      ok: false,
      error: "Pendaftaran belum berhasil diproses. Silakan coba kembali.",
    };
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}
