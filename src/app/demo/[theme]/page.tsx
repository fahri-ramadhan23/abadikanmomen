import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  DEFAULT_THEMES,
  SITE_NAME,
  buildWhatsAppUrl,
  type KnownThemeSlug,
} from "@/lib/constants";
import { COLOR_PALETTES } from "@/lib/palettes";
import { getPublicSiteConfig } from "@/server/queries/public";
import { sanitizeText } from "@/lib/sanitize";
import {
  buildDemoInvitationData,
  resolveThemeComponent,
} from "@/themes";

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
  searchParams: Promise<{ to?: string; warna?: string }>;
}) {
  const [{ theme }, { to, warna }, site] = await Promise.all([
    params,
    searchParams,
    getPublicSiteConfig(),
  ]);

  const matched = findDemoTheme(theme);
  if (!matched) {
    notFound();
  }

  const demoSlug = matched.slug as KnownThemeSlug;
  const validPalette = COLOR_PALETTES.find((p) => p.id === warna)?.id;
  const invitation = buildDemoInvitationData(demoSlug, validPalette);
  const ThemeComponent = resolveThemeComponent(demoSlug);
  const guestName = to ? sanitizeText(to, 80) : "Keluarga Bpk. Hendra";

  const waHref = buildWhatsAppUrl(
    `Halo ${site.brandName}, saya menyukai demo tema *${matched.name}* (warna: ${invitation.colorPalette}) dan ingin memesan undangan pernikahan digital.`,
    site.waNumber
  );

  return (
    <div className="relative">
      {/* Live Floating Color Palette & Theme Bar */}
      <div className="fixed bottom-4 left-4 right-16 z-40 flex max-w-fit flex-wrap items-center gap-2 rounded-2xl border border-gold/40 bg-charcoal/92 px-3.5 py-2 text-xs text-ivory shadow-soft backdrop-blur-sm">
        <Link href="/tema" className="px-1.5 text-ivory/80 hover:text-ivory">
          &larr; Tema
        </Link>
        <span className="text-ivory/30">|</span>
        <div
          aria-label="Coba ganti palet warna undangan"
          className="flex items-center gap-1.5"
        >
          <span className="hidden text-[11px] text-ivory/75 md:inline">
            Warna:
          </span>
          {COLOR_PALETTES.map((p) => {
            const active = invitation.colorPalette === p.id;
            return (
              <Link
                key={p.id}
                href={`/demo/${demoSlug}?warna=${p.id}${to ? `&to=${encodeURIComponent(to)}` : ""}`}
                title={p.name}
                aria-label={`Ganti ke warna ${p.name}`}
                style={{ backgroundColor: p.accent }}
                className={`h-4 w-4 rounded-full border transition-transform hover:scale-110 ${
                  active
                    ? "scale-125 border-white ring-2 ring-white/60"
                    : "border-white/40"
                }`}
              />
            );
          })}
        </div>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-1 rounded-full bg-gold px-3 py-1 font-medium text-ivory hover:bg-gold/90"
        >
          Pesan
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
