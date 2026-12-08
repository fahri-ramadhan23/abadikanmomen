import { db } from "@/server/db";
import {
  DEFAULT_PACKAGES,
  DEFAULT_THEMES,
  DEFAULT_WA_NUMBER,
  SITE_NAME,
} from "@/lib/constants";

export interface PublicPackageView {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  durationMonths: number;
  maxPhotos: number;
  features: string[];
  isPopular: boolean;
}

export interface PublicThemeView {
  id: string;
  slug: string;
  name: string;
  description: string;
  previewImage: string;
  accentColor: string;
  isPremium: boolean;
}

export interface PublicSiteConfig {
  brandName: string;
  waNumber: string;
  paymentAccounts: string;
}

export async function getPublicSiteConfig(): Promise<PublicSiteConfig> {
  if (!process.env.DATABASE_URL) {
    return {
      brandName: SITE_NAME,
      waNumber: DEFAULT_WA_NUMBER,
      paymentAccounts: "BCA 7410-8829-10 a.n. Abadikan Momen Digital",
    };
  }
  try {
    const rows = await db.siteSetting.findMany();
    const map = new Map(rows.map((r) => [r.key, r.value]));
    return {
      brandName: map.get("brandName") || SITE_NAME,
      waNumber: map.get("waNumber") || DEFAULT_WA_NUMBER,
      paymentAccounts:
        map.get("paymentAccounts") ||
        "BCA 7410-8829-10 a.n. Abadikan Momen Digital",
    };
  } catch {
    return {
      brandName: SITE_NAME,
      waNumber: DEFAULT_WA_NUMBER,
      paymentAccounts: "BCA 7410-8829-10 a.n. Abadikan Momen Digital",
    };
  }
}

export async function getPublicPackages(): Promise<PublicPackageView[]> {
  if (process.env.DATABASE_URL) {
    try {
      const packages = await db.package.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      });

      if (packages.length > 0) {
        return packages.map((pkg) => ({
          id: pkg.id,
          slug: pkg.slug,
          name: pkg.name,
          description: pkg.description,
          price: pkg.price,
          durationMonths: pkg.durationMonths,
          maxPhotos: pkg.maxPhotos,
          features: pkg.features,
          isPopular: pkg.isPopular,
        }));
      }
    } catch {
      // Fallback to static seed definitions when database is unreachable
    }
  }

  return DEFAULT_PACKAGES.map((pkg) => ({
    id: pkg.slug,
    slug: pkg.slug,
    name: pkg.name,
    description: pkg.description,
    price: pkg.price,
    durationMonths: pkg.durationMonths,
    maxPhotos: pkg.maxPhotos,
    features: pkg.features,
    isPopular: pkg.isPopular,
  }));
}

export async function getPublicThemes(): Promise<PublicThemeView[]> {
  if (process.env.DATABASE_URL) {
    try {
      const themes = await db.theme.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      });

      if (themes.length > 0) {
        return themes.map((t) => ({
          id: t.id,
          slug: t.slug,
          name: t.name,
          description: t.description,
          previewImage: t.previewImage,
          accentColor: t.accentColor,
          isPremium: t.isPremium,
        }));
      }
    } catch {
      // Fallback to static seed definitions when database is unreachable
    }
  }

  return DEFAULT_THEMES.map((t) => ({
    id: t.slug,
    slug: t.slug,
    name: t.name,
    description: t.description,
    previewImage: t.previewImage,
    accentColor: t.accentColor,
    isPremium: t.isPremium,
  }));
}
