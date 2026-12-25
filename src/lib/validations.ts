import { z } from "zod";
import { RESERVED_SLUGS } from "@/lib/constants";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Masukkan alamat email yang valid."),
  password: z
    .string()
    .min(6, "Kata sandi minimal 6 karakter.")
    .max(100, "Kata sandi terlalu panjang."),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Nama lengkap minimal 2 karakter.")
      .max(80, "Nama lengkap maksimal 80 karakter."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Masukkan alamat email yang valid."),
    password: z
      .string()
      .min(8, "Kata sandi minimal 8 karakter.")
      .max(100, "Kata sandi terlalu panjang."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi kata sandi tidak sama.",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(80, "Nama maksimal 80 karakter."),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Masukkan kata sandi saat ini."),
    newPassword: z
      .string()
      .min(8, "Kata sandi baru minimal 8 karakter.")
      .max(100, "Kata sandi terlalu panjang."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Konfirmasi kata sandi baru tidak cocok.",
    path: ["confirmPassword"],
  });

export const slugFieldSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Slug minimal 3 karakter.")
  .max(60, "Slug maksimal 60 karakter.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Gunakan huruf kecil, angka, dan tanda hubung (-)."
  )
  .refine((val) => !RESERVED_SLUGS.has(val), {
    message: "Slug ini dicadangkan oleh sistem. Pilih kombinasi nama lain.",
  });

export const coupleStepSchema = z.object({
  groomName: z.string().trim().min(2, "Nama lengkap mempelai pria wajib diisi.").max(120),
  groomNick: z.string().trim().min(1, "Nama panggilan pria wajib diisi.").max(40),
  groomParents: z.string().trim().max(200).optional().default(""),
  groomBio: z.string().trim().max(300).optional().default(""),
  groomPhoto: z.string().max(750_000).nullable().optional(),
  brideName: z.string().trim().min(2, "Nama lengkap mempelai wanita wajib diisi.").max(120),
  brideNick: z.string().trim().min(1, "Nama panggilan wanita wajib diisi.").max(40),
  brideParents: z.string().trim().max(200).optional().default(""),
  brideBio: z.string().trim().max(300).optional().default(""),
  bridePhoto: z.string().max(750_000).nullable().optional(),
});

export const eventItemSchema = z.object({
  type: z.enum(["AKAD", "RESEPSI"]),
  date: z.string().min(1, "Tanggal acara wajib diisi."),
  startTime: z.string().trim().min(1, "Jam mulai wajib diisi.").max(40),
  endTime: z.string().trim().max(40).optional().default(""),
  venueName: z.string().trim().min(2, "Nama tempat wajib diisi.").max(120),
  address: z.string().trim().min(4, "Alamat lengkap wajib diisi.").max(300),
  mapsUrl: z.string().trim().max(500).optional().default(""),
});

export const loveStoryItemSchema = z.object({
  title: z.string().trim().min(2, "Judul momen minimal 2 karakter.").max(100),
  date: z.string().trim().min(2, "Waktu momen wajib diisi.").max(60),
  body: z.string().trim().min(4, "Cerita singkat minimal 4 karakter.").max(600),
});

export const giftAccountItemSchema = z.object({
  type: z.enum(["BANK", "EWALLET"]),
  provider: z.string().trim().min(2, "Nama bank / e-wallet / label alamat wajib diisi.").max(60),
  accountName: z.string().trim().min(2, "Nama penerima wajib diisi.").max(100),
  accountNumber: z.string().trim().min(4, "Nomor rekening atau alamat pengiriman wajib diisi.").max(240),
  qrUrl: z.string().trim().max(750_000).nullable().optional(),
});

export const settingsStepSchema = z.object({
  slug: slugFieldSchema,
  salutation: z.enum(["ISLAMI", "UMUM", "KRISTIANI"]),
  openingText: z.string().trim().min(10, "Teks pembuka minimal 10 karakter.").max(1000),
  closingText: z.string().trim().min(10, "Teks penutup minimal 10 karakter.").max(1000),
});

export const guestSchema = z.object({
  name: z.string().trim().min(2, "Nama tamu minimal 2 karakter.").max(100),
  phone: z
    .string()
    .trim()
    .max(25, "Nomor WhatsApp terlalu panjang.")
    .optional()
    .default(""),
});

export const rsvpSchema = z.object({
  invitationId: z.string().min(1),
  guestName: z.string().trim().min(2, "Mohon isi nama lengkap Anda.").max(100),
  status: z.enum(["HADIR", "TIDAK_HADIR"]),
  guestCount: z.coerce.number().int().min(1).max(10).default(1),
});

export const wishSchema = z.object({
  invitationId: z.string().min(1),
  name: z.string().trim().min(2, "Mohon isi nama Anda.").max(100),
  message: z
    .string()
    .trim()
    .min(4, "Ucapan minimal 4 karakter.")
    .max(500, "Ucapan maksimal 500 karakter."),
});

export const adminPackageSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(60),
  slug: z.string().trim().toLowerCase().min(2).max(60),
  description: z.string().trim().max(240).default(""),
  price: z.coerce.number().int().min(0).max(50000000),
  durationMonths: z.coerce.number().int().min(1).max(60),
  maxPhotos: z.coerce.number().int().min(1).max(100),
  featuresText: z.string().min(3, "Isi minimal satu fitur."),
  hasMusic: z.boolean().default(false),
  hasWishes: z.boolean().default(false),
  hasDigitalGift: z.boolean().default(false),
  hasLoveStory: z.boolean().default(false),
  removeWatermark: z.boolean().default(false),
  customSlug: z.boolean().default(false),
  allThemes: z.boolean().default(false),
  isPopular: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

export const adminThemeSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().min(4).max(300),
  previewImage: z.string().trim().min(1).max(750_000),
  accentColor: z.string().trim().regex(/^#[0-9A-Fa-f]{6}$/, "Gunakan format hex #RRGGBB."),
  isPremium: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(100),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
