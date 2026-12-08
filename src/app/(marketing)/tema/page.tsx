import type { Metadata } from "next";
import { Palette } from "lucide-react";
import { getPublicSiteConfig, getPublicThemes } from "@/server/queries/public";
import { ThemeCard } from "@/components/marketing/theme-card";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = {
  title: "Katalog Tema Undangan",
  description:
    "Jelajahi koleksi tema undangan pernikahan digital orisinal bergaya klasik, minimalis, dan natural.",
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
          Katalog Desain
        </p>
        <h1 className="mt-3 font-heading text-4xl font-semibold text-charcoal sm:text-5xl">
          Koleksi Tema Undangan
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-charcoal/75 sm:text-base">
          Setiap tema dirancang mobile-first agar nyaman dibaca di berbagai
          ukuran layar ponsel serta dilengkapi animasi lembut yang sopan.
        </p>
      </div>

      <div className="mt-12">
        {themes.length === 0 ? (
          <EmptyState
            icon={Palette}
            title="Belum ada tema yang ditampilkan"
            description="Koleksi tema sedang diperbarui. Silakan kembali beberapa saat lagi atau hubungi kami via WhatsApp."
          />
        ) : (
          <div className="grid gap-8 md:grid-cols-3">
            {themes.map((theme) => (
              <ThemeCard
                key={theme.id}
                theme={theme}
                waNumber={site.waNumber}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
