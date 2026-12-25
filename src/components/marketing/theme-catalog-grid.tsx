"use client";

import * as React from "react";
import Link from "next/link";
import {
  THEME_CATEGORIES,
  type KnownThemeSlug,
  type ThemeCategory,
} from "@/lib/constants";
import { COLOR_PALETTES } from "@/lib/palettes";
import { ThemeCard } from "@/components/marketing/theme-card";
import type { PublicThemeView } from "@/server/queries/public";
import { cn } from "@/lib/utils";

const FILTER_TABS: Array<"Semua" | ThemeCategory> = [
  "Semua",
  "Adat Nusantara",
  "Romantis & Pastel",
  "Modern & Editorial",
  "Natural & Islami",
];

export function ThemeCatalogGrid({
  themes,
  waNumber,
}: {
  themes: PublicThemeView[];
  waNumber: string;
}) {
  const [category, setCategory] = React.useState<"Semua" | ThemeCategory>(
    "Semua"
  );

  const filtered =
    category === "Semua"
      ? themes
      : themes.filter(
          (t) => THEME_CATEGORIES[t.slug as KnownThemeSlug] === category
        );

  return (
    <div className="space-y-8">
      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {FILTER_TABS.map((tab) => {
          const active = category === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setCategory(tab)}
              className={cn(
                "rounded-full border px-4 py-2 text-xs font-medium transition-colors sm:text-sm",
                active
                  ? "border-deep-green bg-deep-green text-ivory shadow-sm"
                  : "border-gold/30 bg-white/85 text-charcoal/80 hover:bg-sand/60"
              )}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* 12 Color Palettes Quick Preview Bar */}
      <div className="rounded-2xl border border-gold/25 bg-white/85 p-4 text-center">
        <p className="text-xs font-medium text-charcoal/75">
          Setiap tema di bawah juga mendukung{" "}
          <strong className="text-charcoal">14 Palet Warna Kustom</strong> —
          klik warna untuk mencoba langsung:
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {COLOR_PALETTES.map((p) => (
            <Link
              key={p.id}
              href={`/demo/rona-blush?warna=${p.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/10 bg-ivory px-3 py-1 text-xs font-medium text-charcoal transition-transform hover:-translate-y-0.5"
            >
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-full border border-black/10"
                style={{ backgroundColor: p.accent }}
              />
              {p.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Theme Grid */}
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((theme) => (
          <ThemeCard key={theme.id} theme={theme} waNumber={waNumber} />
        ))}
      </div>
    </div>
  );
}
