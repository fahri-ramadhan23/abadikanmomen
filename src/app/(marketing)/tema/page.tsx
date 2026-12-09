import type { Metadata } from "next";
import { Palette } from "lucide-react";
import { getPublicSiteConfig, getPublicThemes } from "@/server/queries/public";
import { ThemeCatalogGrid } from "@/components/marketing/theme-catalog-grid";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = {
  title: "Katalog 12 Tema & 12 Palet Warna Undangan",
  description:
    "Jelajahi 12 koleksi desain tema undangan pernikahan digital mulai dari Adat Jawa, Maroon, Islami Zamrud, Ballroom Malam Keemasan, Pastel Korea, hingga Minimalis.",
};

export const dynamic = "force-dynamic";

export default async function TemaCatalogPage() {
  const [site, themes] = await Promise.all([
    getPublicSiteConfig(),
    getPublicThemes(),
  ]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs uppercase tracking-[0.24em] text-gold">
          12 Desain &times; 12 Palet Warna
        </p>
        <h1 className="mt-3 font-heading text-4xl font-semibold text-charcoal sm:text-5xl">
          Pilih Gaya Sesuai Selera Pernikahanmu
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-charcoal/75 sm:text-base">
          Mulai dari khidmatnya Adat Keraton &amp; Maroon, teduhnya Kubah
          Zamrud Islami, mewahnya Malam Keemasan Ballroom, manisnya Lilac
          Pastel, hingga Minimalis Modern.
        </p>
      </div>

      <div className="mt-10">
        {themes.length === 0 ? (
          <EmptyState
            icon={Palette}
            title="Belum ada tema yang ditampilkan"
            description="Koleksi tema sedang diperbarui. Silakan kembali beberapa saat lagi atau hubungi kami via WhatsApp."
          />
        ) : (
          <ThemeCatalogGrid themes={themes} waNumber={site.waNumber} />
        )}
      </div>
    </main>
  );
}
