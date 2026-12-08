import { NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { slugFieldSchema } from "@/lib/validations";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { available: false, message: "Sesi tidak valid." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawSlug = searchParams.get("slug") ?? "";
  const excludeId = searchParams.get("excludeId") ?? "";

  const parsed = slugFieldSchema.safeParse(rawSlug);
  if (!parsed.success) {
    return NextResponse.json({
      available: false,
      message: parsed.error.issues[0]?.message ?? "Format slug tidak valid.",
    });
  }

  const existing = await db.invitation.findFirst({
    where: {
      slug: parsed.data,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });

  if (existing) {
    return NextResponse.json({
      available: false,
      message: "Tautan ini sudah digunakan pasangan lain.",
    });
  }

  return NextResponse.json({
    available: true,
    message: "Tautan tersedia dan siap digunakan.",
  });
}
