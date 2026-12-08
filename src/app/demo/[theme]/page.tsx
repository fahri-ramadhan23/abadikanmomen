import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  DEFAULT_THEMES,
  SITE_NAME,
  buildWhatsAppUrl,
} from "@/lib/constants";
import { getPublicSiteConfig } from "@/server/queries/public";
import { sanitizeText } from "@/lib/sanitize";
import {
  buildDemoInvitationData,
  resolveThemeComponent,
} from "@/themes";

type ValidDemoSlug = "klasik-emas" | "minimalis-putih" | "rustic-sage";

function findDemoTheme(slug: string) {
  return DEFAULT_THEMES.find((t) => t.slug === slug);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ theme: string }>;
}): Promise<Metadata> {
  const { theme } = await params;
  const meta = findDemoTheme(theme);
  if (!meta) return { title: "Demo Tema" };

  return {
    title: `Demo Tema ${meta.name}`,
    description: meta.description,
    openGraph: {
      title: `Demo Tema ${meta.name} | ${SITE_NAME}`,
      description: meta.description,
      images: [meta.previewImage],
    },
  };
}

export default async function DemoThemePage({
  params,
  searchParams,
}: {
  params: Promise<{ theme: string }>;
  searchParams: Promise<{ to?: string }>;
}) {
  const [{ theme }, { to }, site] = await Promise.all([
    params,
    searchParams,
    getPublicSiteConfig(),
  ]);

  const matched = findDemoTheme(theme);
  if (!matched) {
    notFound();
  }

  const demoSlug = matched.slug as ValidDemoSlug;
  const invitation = buildDemoInvitationData(demoSlug);
  const ThemeComponent = resolveThemeComponent(demoSlug);
  const guestName = to ? sanitizeText(to, 80) : "Keluarga Bpk. Hendra";

  const waHref = buildWhatsAppUrl(
    `Halo ${site.brandName}, saya menyukai demo tema *${matched.name}* dan ingin memesan undangan pernikahan digital.`,
    site.waNumber
  );

  return (
    <div className="relative">
      <div className="fixed bottom-5 left-4 z-40 flex flex-wrap items-center gap-2 rounded-full border border-gold/40 bg-charcoal/90 px-3.5 py-2 text-xs text-ivory shadow-soft backdrop-blur-sm">
        <Link
          href="/tema"
          className="px-2 text-ivory/80 hover:text-ivory"
        >
          &larr; Katalog
        </Link>
        <span className="text-ivory/30">|</span>
        <span className="hidden text-gold sm:inline">
          Demo: {matched.name}
        </span>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-gold px-3 py-1 font-medium text-ivory hover:bg-gold/90"
        >
          Pesan Tema Ini
        </a>
      </div>

      <ThemeComponent
        invitation={invitation}
        guestName={guestName}
        isDemo
      />
    </div>
  );
}
