import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import sharp from "sharp";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { auth } from "@/server/auth";
import { checkRateLimit } from "@/lib/rate-limit";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_AUDIO_BYTES = 4 * 1024 * 1024; // 4 MB

const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_AUDIO_MIMES = new Set(["audio/mpeg", "audio/mp3", "audio/wav"]);

function hasValidImageSignature(buf: Buffer): boolean {
  if (buf.length < 12) return false;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
  // PNG: 89 50 4E 47
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return true;
  }
  // WEBP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return true;
  }
  return false;
}

function hasValidAudioSignature(buf: Buffer): boolean {
  if (buf.length < 12) return false;
  // ID3 tag
  if (buf.subarray(0, 3).toString("ascii") === "ID3") return true;
  // MPEG audio frame sync
  if (buf[0] === 0xff && (buf[1]! & 0xe0) === 0xe0) return true;
  // WAV: RIFF....WAVE
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WAVE"
  ) {
    return true;
  }
  return false;
}

function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

async function uploadBufferToCloudinary(
  buffer: Buffer,
  folder: string,
  resourceType: "image" | "video"
): Promise<string> {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        ...(resourceType === "image" ? { format: "webp" } : {}),
      },
      (error, result) => {
        if (error || !result?.secure_url) {
          reject(error ?? new Error("Upload Cloudinary gagal."));
          return;
        }
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Sesi berakhir. Silakan masuk kembali." },
      { status: 401 }
    );
  }

  const limit = checkRateLimit(`upload:${session.user.id}`, 30, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Batas unggah tercapai. Silakan tunggu beberapa menit." },
      { status: 429 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const kind = (formData.get("kind") as string | null) ?? "image";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Berkas tidak ditemukan." },
        { status: 400 }
      );
    }

    if (kind === "audio") {
      if (!ALLOWED_AUDIO_MIMES.has(file.type)) {
        return NextResponse.json(
          { error: "Format audio harus berupa MP3 atau WAV." },
          { status: 400 }
        );
      }
      if (file.size > MAX_AUDIO_BYTES) {
        return NextResponse.json(
          { error: "Ukuran berkas musik maksimal 4 MB." },
          { status: 400 }
        );
      }

      const rawBuffer = Buffer.from(await file.arrayBuffer());
      if (!hasValidAudioSignature(rawBuffer)) {
        return NextResponse.json(
          { error: "Berkas audio tidak valid atau rusak." },
          { status: 400 }
        );
      }

      if (isCloudinaryConfigured()) {
        const url = await uploadBufferToCloudinary(
          rawBuffer,
          "abadikanmomen/audio",
          "video"
        );
        return NextResponse.json({ url });
      }

      if (process.env.NODE_ENV === "production") {
        // shortcut: inline audio data URI fallback on serverless when Cloudinary env vars are not set; configure CLOUDINARY_* for CDN storage
        if (rawBuffer.length > 2 * 1024 * 1024) {
          return NextResponse.json(
            { error: "Tanpa Cloudinary, ukuran MP3 maksimal 2 MB." },
            { status: 400 }
          );
        }
        const mime = file.type === "audio/wav" ? "audio/wav" : "audio/mpeg";
        return NextResponse.json({
          url: `data:${mime};base64,${rawBuffer.toString("base64")}`,
        });
      }

      // shortcut: local disk upload fallback for local dev without Cloudinary keys; configure CLOUDINARY_* on Vercel
      const ext = file.type === "audio/wav" ? "wav" : "mp3";
      const filename = `${crypto.randomUUID()}.${ext}`;
      const outDir = path.join(process.cwd(), "public", "uploads");
      await fs.mkdir(outDir, { recursive: true });
      await fs.writeFile(path.join(outDir, filename), rawBuffer);
      return NextResponse.json({ url: `/uploads/${filename}` });
    }

    if (!ALLOWED_IMAGE_MIMES.has(file.type)) {
      return NextResponse.json(
        { error: "Format gambar harus JPG, PNG, atau WebP." },
        { status: 400 }
      );
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "Ukuran foto maksimal 5 MB per berkas." },
        { status: 400 }
      );
    }

    const rawBuffer = Buffer.from(await file.arrayBuffer());
    if (!hasValidImageSignature(rawBuffer)) {
      return NextResponse.json(
        { error: "Berkas gambar tidak valid." },
        { status: 400 }
      );
    }

    const webpBuffer = await sharp(rawBuffer)
      .rotate()
      .resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer();

    if (isCloudinaryConfigured()) {
      const url = await uploadBufferToCloudinary(
        webpBuffer,
        "abadikanmomen/images",
        "image"
      );
      return NextResponse.json({ url });
    }

    if (process.env.NODE_ENV === "production") {
      // shortcut: inline compressed WebP data URI fallback on Vercel serverless until CLOUDINARY_* env vars are added
      const compactWebp = await sharp(rawBuffer)
        .rotate()
        .resize({
          width: 1080,
          height: 1080,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 76 })
        .toBuffer();
      return NextResponse.json({
        url: `data:image/webp;base64,${compactWebp.toString("base64")}`,
      });
    }

    const filename = `${crypto.randomUUID()}.webp`;
    const outDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(outDir, { recursive: true });
    await fs.writeFile(path.join(outDir, filename), webpBuffer);
    return NextResponse.json({ url: `/uploads/${filename}` });
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses unggahan berkas." },
      { status: 500 }
    );
  }
}
