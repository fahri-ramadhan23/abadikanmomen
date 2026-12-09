"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Check, ArrowRight } from "lucide-react";
import { Stepper, type StepItem } from "@/components/ui/stepper";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { createDraftInvitationAction } from "@/server/actions/invitation";
import { COLOR_PALETTES, THEME_DEFAULT_PALETTE } from "@/lib/palettes";
import { formatRupiah, cn } from "@/lib/utils";
import type { PublicPackageView, PublicThemeView } from "@/server/queries/public";

export const BUILDER_STEPS: StepItem[] = [
  { id: 1, title: "Pilih Tema", shortTitle: "Tema" },
  { id: 2, title: "Data Mempelai", shortTitle: "Mempelai" },
  { id: 3, title: "Jadwal Acara", shortTitle: "Acara" },
  { id: 4, title: "Galeri Foto", shortTitle: "Galeri" },
  { id: 5, title: "Cerita & Game", shortTitle: "Cerita/Game" },
  { id: 6, title: "Amplop Digital", shortTitle: "Amplop" },
  { id: 7, title: "Musik Latar", shortTitle: "Musik" },
  { id: 8, title: "Pengaturan", shortTitle: "Pengaturan" },
];

export function NewInvitationStarter({
  themes,
  packages,
  initialPackageSlug,
}: {
  themes: PublicThemeView[];
  packages: PublicPackageView[];
  initialPackageSlug?: string;
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [selectedTheme, setSelectedTheme] = React.useState<string>(
    themes[0]?.slug ?? "klasik-emas"
  );
  const [selectedPalette, setSelectedPalette] = React.useState<string>(
    THEME_DEFAULT_PALETTE[themes[0]?.slug ?? "klasik-emas"] ?? "klasik-emas"
  );
  const [selectedPackage, setSelectedPackage] = React.useState<string>(
    packages.find((p) => p.slug === initialPackageSlug)?.slug ??
      packages.find((p) => p.isPopular)?.slug ??
      packages[0]?.slug ??
      "premium"
  );
  const [submitting, setSubmitting] = React.useState(false);

  async function handleStart() {
    setSubmitting(true);
    const res = await createDraftInvitationAction({
      themeSlugOrId: selectedTheme,
      packageSlugOrId: selectedPackage,
      colorPalette: selectedPalette,
    });

    if (!res.ok || !res.id) {
      toast({
        title: "Belum dapat membuat draf",
        description: res.error ?? "Silakan coba lagi.",
        variant: "error",
      });
      setSubmitting(false);
      return;
    }

    toast({
      title: "Draf undangan dibuat",
      description: "Silakan lengkapi data mempelai pada langkah berikutnya.",
      variant: "success",
    });
    router.push(`/dashboard/undangan/${res.id}?step=2`);
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-gold">
          Undangan Baru
        </p>
        <h1 className="mt-1 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
          Mulai Rancang Undangan Pernikahan
        </h1>
        <p className="mt-1 text-sm text-charcoal/70">
          Pilih tema awal dan rencana paket Anda. Seluruh pilihan masih dapat
          diubah kapan saja sebelum diaktifkan.
        </p>
      </div>

      <Stepper steps={BUILDER_STEPS} currentStep={1} />

      <Card className="border-gold/25 bg-white/90 p-6 sm:p-8">
        <h2 className="font-heading text-2xl font-semibold text-charcoal">
          1. Pilih Tema Tampilan
        </h2>
        <p className="mt-1 text-sm text-charcoal/70">
          Klik salah satu desain untuk dijadikan dasar tampilan undangan Anda.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          {themes.map((theme) => {
            const active = selectedTheme === theme.slug;
            return (
              <button
                key={theme.slug}
                type="button"
                onClick={() => {
                  setSelectedTheme(theme.slug);
                  setSelectedPalette(
                    THEME_DEFAULT_PALETTE[theme.slug] ?? "klasik-emas"
                  );
                }}
                className={cn(
                  "group flex flex-col overflow-hidden rounded-2xl border text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                  active
                    ? "border-gold bg-ivory ring-2 ring-gold/40"
                    : "border-gold/25 bg-white hover:border-gold/50"
                )}
              >
                <div className="relative aspect-[3/4] w-full bg-sand/40">
                  <Image
                    src={theme.previewImage}
                    alt={theme.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 240px"
                    className="object-cover"
                  />
                  {active ? (
                    <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-deep-green text-ivory shadow-sm">
                      <Check className="h-4 w-4" />
                    </span>
                  ) : null}
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-heading text-xl font-semibold text-charcoal">
                      {theme.name}
                    </p>
                    {theme.isPremium ? (
                      <Badge variant="gold">Eksklusif</Badge>
                    ) : null}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-charcoal/65">
                    {theme.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-8 border-t border-gold/20 pt-6">
          <h3 className="font-heading text-xl font-semibold text-charcoal">
            Pilih Palet Warna Undangan (12 Warna Tersedia)
          </h3>
          <p className="mt-0.5 text-xs text-charcoal/65">
            Bebas padukan tema pilihan Anda dengan nuansa warna favorit.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
            {COLOR_PALETTES.map((p) => {
              const active = selectedPalette === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPalette(p.id)}
                  className={cn(
                    "rounded-xl border p-3 text-left transition-all",
                    active
                      ? "border-gold bg-ivory ring-2 ring-gold/35"
                      : "border-gold/20 bg-white hover:border-gold/45"
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-4 w-4 rounded-full border border-black/10"
                      style={{ backgroundColor: p.bg }}
                    />
                    <span
                      className="h-4 w-4 rounded-full border border-black/10"
                      style={{ backgroundColor: p.surface }}
                    />
                    <span
                      className="h-4 w-4 rounded-full border border-black/10"
                      style={{ backgroundColor: p.accent }}
                    />
                  </div>
                  <p className="mt-2 text-xs font-semibold text-charcoal">
                    {p.name}
                  </p>
                  <p className="line-clamp-1 text-[11px] text-charcoal/60">
                    {p.tagline}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 border-t border-gold/20 pt-6">
          <h3 className="font-heading text-xl font-semibold text-charcoal">
            Rencana Paket Fitur
          </h3>
          <p className="mt-0.5 text-xs text-charcoal/65">
            Menentukan kuota maksimal foto galeri pada draf Anda (belum dikenakan
            tagihan).
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {packages.map((pkg) => {
              const active = selectedPackage === pkg.slug;
              return (
                <button
                  key={pkg.slug}
                  type="button"
                  onClick={() => setSelectedPackage(pkg.slug)}
                  className={cn(
                    "rounded-xl border p-4 text-left transition-colors",
                    active
                      ? "border-gold bg-sand/50"
                      : "border-gold/20 bg-white hover:bg-sand/25"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-heading text-xl font-semibold text-charcoal">
                      {pkg.name}
                    </span>
                    <span className="text-xs font-medium text-deep-green">
                      {formatRupiah(pkg.price)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-charcoal/65">
                    Hingga {pkg.maxPhotos} foto &bull; Aktif {pkg.durationMonths}{" "}
                    bulan
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex justify-end">
          <Button size="lg" onClick={handleStart} isLoading={submitting}>
            Simpan Draf &amp; Isi Data Mempelai
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
