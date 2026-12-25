"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Reorder } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  GripVertical,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { Stepper } from "@/components/ui/stepper";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge, Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import {
  AudioUploader,
  SingleImageUploader,
} from "@/components/dashboard/media-uploader";
import { BUILDER_STEPS } from "@/components/dashboard/new-invitation-starter";
import {
  BUILT_IN_MUSIC,
  SALUTATION_PRESETS,
  SITE_DOMAIN,
} from "@/lib/constants";
import {
  COLOR_PALETTES,
  THEME_DEFAULT_PALETTE,
  getDefaultQuizQuestions,
  type QuizQuestionItem,
} from "@/lib/palettes";
import {
  saveStepCoupleAction,
  saveStepEventsAction,
  saveStepGalleryAction,
  saveStepGiftsAction,
  saveStepLoveStoryAction,
  saveStepMusicAction,
  saveStepSettingsAction,
  saveStepThemeAction,
  submitOrderForInvitationAction,
} from "@/server/actions/invitation";
import { cn, formatRupiah, slugify } from "@/lib/utils";

export interface BuilderThemeOption {
  id: string;
  slug: string;
  name: string;
  description: string;
  previewImage: string;
  isPremium: boolean;
}

export interface BuilderPackageOption {
  id: string;
  slug: string;
  name: string;
  price: number;
  durationMonths: number;
  maxPhotos: number;
}

export interface BuilderInitialData {
  id: string;
  slug: string;
  status: "DRAFT" | "MENUNGGU_PEMBAYARAN" | "AKTIF" | "KEDALUWARSA";
  themeId: string;
  packageId: string | null;
  colorPalette: string;
  enableGame: boolean;
  quizQuestions: QuizQuestionItem[];
  dressCode: string;
  liveStreamUrl: string;
  salutation: "ISLAMI" | "UMUM" | "KRISTIANI";
  groomName: string;
  groomNick: string;
  groomParents: string;
  groomBio: string;
  groomPhoto: string | null;
  brideName: string;
  brideNick: string;
  brideParents: string;
  brideBio: string;
  bridePhoto: string | null;
  openingText: string;
  closingText: string;
  musicUrl: string | null;
  events: Array<{
    type: "AKAD" | "RESEPSI";
    date: string;
    startTime: string;
    endTime: string;
    venueName: string;
    address: string;
    mapsUrl: string;
  }>;
  gallery: Array<{
    key: string;
    url: string;
    caption: string;
  }>;
  loveStories: Array<{
    key: string;
    title: string;
    date: string;
    body: string;
  }>;
  giftAccounts: Array<{
    key: string;
    type: "BANK" | "EWALLET";
    provider: string;
    accountName: string;
    accountNumber: string;
    qrUrl: string | null;
  }>;
}

interface InvitationBuilderProps {
  initialData: BuilderInitialData;
  themes: BuilderThemeOption[];
  packages: BuilderPackageOption[];
  paymentAccounts: string;
  initialStep?: number;
}

export function InvitationBuilder({
  initialData,
  themes,
  packages,
  paymentAccounts,
  initialStep = 1,
}: InvitationBuilderProps) {
  const { toast } = useToast();
  const [step, setStep] = React.useState<number>(
    initialStep >= 1 && initialStep <= 8 ? initialStep : 1
  );
  const [saveState, setSaveState] = React.useState<
    "idle" | "saving" | "saved" | "error"
  >("saved");

  // Step 1: Theme, color palette & target package
  const [themeId, setThemeId] = React.useState(initialData.themeId);
  const [colorPalette, setColorPalette] = React.useState(
    initialData.colorPalette || "default"
  );
  const [packageId, setPackageId] = React.useState<string>(
    initialData.packageId ?? packages[0]?.id ?? ""
  );

  // Step 2: Couple
  const [couple, setCouple] = React.useState({
    groomName: initialData.groomName,
    groomNick: initialData.groomNick,
    groomParents: initialData.groomParents,
    groomBio: initialData.groomBio,
    groomPhoto: initialData.groomPhoto,
    brideName: initialData.brideName,
    brideNick: initialData.brideNick,
    brideParents: initialData.brideParents,
    brideBio: initialData.brideBio,
    bridePhoto: initialData.bridePhoto,
  });

  // Step 3: Events
  const defaultDate = new Date(Date.now() + 45 * 86400000)
    .toISOString()
    .slice(0, 10);
  const existingAkad = initialData.events.find((e) => e.type === "AKAD");
  const existingResepsi = initialData.events.find((e) => e.type === "RESEPSI");

  const [akad, setAkad] = React.useState({
    type: "AKAD" as const,
    enabled: true,
    date: existingAkad?.date ?? defaultDate,
    startTime: existingAkad?.startTime ?? "08.00 WIB",
    endTime: existingAkad?.endTime ?? "10.00 WIB",
    venueName: existingAkad?.venueName ?? "",
    address: existingAkad?.address ?? "",
    mapsUrl: existingAkad?.mapsUrl ?? "",
  });

  const [resepsi, setResepsi] = React.useState({
    type: "RESEPSI" as const,
    enabled: Boolean(existingResepsi) || initialData.events.length === 0,
    date: existingResepsi?.date ?? existingAkad?.date ?? defaultDate,
    startTime: existingResepsi?.startTime ?? "11.00 WIB",
    endTime: existingResepsi?.endTime ?? "14.00 WIB",
    venueName: existingResepsi?.venueName ?? "",
    address: existingResepsi?.address ?? "",
    mapsUrl: existingResepsi?.mapsUrl ?? "",
  });

  // Step 4: Gallery
  const [gallery, setGallery] = React.useState(initialData.gallery);
  const [uploadingGallery, setUploadingGallery] = React.useState(false);
  const galleryInputRef = React.useRef<HTMLInputElement>(null);

  // Step 5: Love story & interactive games
  const [loveStories, setLoveStories] = React.useState(initialData.loveStories);
  const [enableGame, setEnableGame] = React.useState(initialData.enableGame);
  const [quizQuestions, setQuizQuestions] = React.useState<QuizQuestionItem[]>(
    initialData.quizQuestions
  );
  const [dressCode, setDressCode] = React.useState(initialData.dressCode);
  const [liveStreamUrl, setLiveStreamUrl] = React.useState(
    initialData.liveStreamUrl
  );

  // Step 6: Digital gifts
  const [giftAccounts, setGiftAccounts] = React.useState(
    initialData.giftAccounts
  );

  // Step 7: Music
  const [musicUrl, setMusicUrl] = React.useState<string | null>(
    initialData.musicUrl
  );

  // Step 8: Settings & Slug
  const [slug, setSlug] = React.useState(initialData.slug);
  const [activeSlug, setActiveSlug] = React.useState(initialData.slug);
  const [salutation, setSalutation] = React.useState(initialData.salutation);
  const [openingText, setOpeningText] = React.useState(initialData.openingText);
  const [closingText, setClosingText] = React.useState(initialData.closingText);
  const [slugCheck, setSlugCheck] = React.useState<{
    checking: boolean;
    available: boolean;
    message: string;
  }>({
    checking: false,
    available: true,
    message: "Tautan aktif saat ini.",
  });
  const [ordering, setOrdering] = React.useState(false);

  const selectedPkg =
    packages.find((p) => p.id === packageId) ?? packages[0] ?? null;
  const maxPhotos = selectedPkg?.maxPhotos ?? 6;

  // Real-time slug availability check
  React.useEffect(() => {
    const cleaned = slug.trim().toLowerCase();
    if (!cleaned) {
      setSlugCheck({
        checking: false,
        available: false,
        message: "Slug tidak boleh kosong.",
      });
      return;
    }

    setSlugCheck((prev) => ({ ...prev, checking: true }));
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/invitations/check-slug?slug=${encodeURIComponent(cleaned)}&excludeId=${encodeURIComponent(initialData.id)}`
        );
        const json = (await res.json()) as {
          available: boolean;
          message: string;
        };
        setSlugCheck({
          checking: false,
          available: Boolean(json.available),
          message: json.message,
        });
      } catch {
        setSlugCheck({
          checking: false,
          available: false,
          message: "Gagal memeriksa ketersediaan slug.",
        });
      }
    }, 450);

    return () => window.clearTimeout(timer);
  }, [slug, initialData.id]);

  const persistStep = React.useCallback(
    async (targetStep: number, showErrorToast = false): Promise<boolean> => {
      setSaveState("saving");
      try {
        let res: { ok: boolean; error?: string; slug?: string } = { ok: true };

        if (targetStep === 1) {
          res = await saveStepThemeAction(
            initialData.id,
            themeId,
            packageId,
            colorPalette
          );
        } else if (targetStep === 2) {
          res = await saveStepCoupleAction(initialData.id, couple);
        } else if (targetStep === 3) {
          res = await saveStepEventsAction(
            initialData.id,
            [akad, resepsi],
            { dressCode, liveStreamUrl }
          );
        } else if (targetStep === 4) {
          res = await saveStepGalleryAction(
            initialData.id,
            gallery.map((g) => ({ url: g.url, caption: g.caption }))
          );
        } else if (targetStep === 5) {
          res = await saveStepLoveStoryAction(
            initialData.id,
            loveStories.map((s) => ({
              title: s.title,
              date: s.date,
              body: s.body,
            })),
            { enableGame, quizQuestions }
          );
        } else if (targetStep === 6) {
          res = await saveStepGiftsAction(initialData.id, giftAccounts);
        } else if (targetStep === 7) {
          res = await saveStepMusicAction(initialData.id, musicUrl);
        } else if (targetStep === 8) {
          res = await saveStepSettingsAction(initialData.id, {
            slug: slug.trim().toLowerCase(),
            salutation,
            openingText,
            closingText,
          });
          if (res.ok && res.slug) {
            setActiveSlug(res.slug);
          }
        }

        if (!res.ok) {
          setSaveState("error");
          if (showErrorToast && res.error) {
            toast({
              title: "Periksa kembali isian langkah ini",
              description: res.error,
              variant: "error",
            });
          }
          return false;
        }

        setSaveState("saved");
        return true;
      } catch {
        setSaveState("error");
        return false;
      }
    },
    [
      initialData.id,
      themeId,
      colorPalette,
      packageId,
      couple,
      akad,
      resepsi,
      dressCode,
      liveStreamUrl,
      gallery,
      loveStories,
      enableGame,
      quizQuestions,
      giftAccounts,
      musicUrl,
      slug,
      salutation,
      openingText,
      closingText,
      toast,
    ]
  );

  // Debounced auto-save whenever current step inputs change
  const hasMountedRef = React.useRef(false);
  React.useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    const timer = window.setTimeout(() => {
      void persistStep(step, false);
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [
    step,
    themeId,
    colorPalette,
    packageId,
    couple,
    akad,
    resepsi,
    dressCode,
    liveStreamUrl,
    gallery,
    loveStories,
    enableGame,
    quizQuestions,
    giftAccounts,
    musicUrl,
    slug,
    salutation,
    openingText,
    closingText,
    persistStep,
  ]);

  async function goToStep(nextStep: number) {
    await persistStep(step, true);
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleMultiGalleryUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const remaining = maxPhotos - gallery.length;
    if (remaining <= 0) {
      toast({
        title: `Kuota ${maxPhotos} foto sudah penuh`,
        description: "Tingkatkan paket pada langkah Tema jika butuh kuota lebih.",
        variant: "error",
      });
      return;
    }

    const batch = files.slice(0, remaining);
    setUploadingGallery(true);

    try {
      const uploadedItems: Array<{ key: string; url: string; caption: string }> =
        [];
      for (const file of batch) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("kind", "image");

        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const json = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !json.url) {
          throw new Error(json.error ?? "Gagal mengunggah salah satu foto.");
        }
        uploadedItems.push({
          key: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          url: json.url,
          caption: "",
        });
      }

      setGallery((prev) => [...prev, ...uploadedItems]);
      toast({
        title: `${uploadedItems.length} foto berhasil ditambahkan`,
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Sebagian foto gagal diunggah",
        description:
          err instanceof Error ? err.message : "Periksa format dan ukuran foto.",
        variant: "error",
      });
    } finally {
      setUploadingGallery(false);
      if (galleryInputRef.current) galleryInputRef.current.value = "";
    }
  }

  async function handleSubmitOrder() {
    if (!packageId) return;
    const saved = await persistStep(8, true);
    if (!saved) return;

    setOrdering(true);
    const res = await submitOrderForInvitationAction(initialData.id, packageId);
    setOrdering(false);

    if (!res.ok) {
      toast({
        title: "Gagal mengajukan pesanan",
        description: res.error,
        variant: "error",
      });
      return;
    }

    toast({
      title: "Pesanan aktivasi dicatat",
      description: "Mengarahkan ke WhatsApp untuk konfirmasi pembayaran.",
      variant: "success",
    });

    if (res.waUrl) {
      window.open(res.waUrl, "_blank", "noopener,noreferrer");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-gold/25 bg-white/85 p-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard"
              className="text-xs font-medium text-charcoal/65 hover:text-deep-green"
            >
              &larr; Dasbor
            </Link>
            <span className="text-charcoal/30">/</span>
            <span className="text-xs text-charcoal/65">/{activeSlug}</span>
          </div>
          <h1 className="mt-1 font-heading text-2xl font-semibold text-charcoal sm:text-3xl">
            {couple.groomNick && couple.brideNick
              ? `Undangan ${couple.groomNick} & ${couple.brideNick}`
              : "Penyusunan Undangan"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-charcoal/65">
            {saveState === "saving" ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-gold" />
                Menyimpan draf...
              </>
            ) : saveState === "error" ? (
              <span className="text-amber-800">Menunggu isian lengkap</span>
            ) : (
              <>
                <Check className="h-3.5 w-3.5 text-deep-green" />
                Draf tersimpan otomatis
              </>
            )}
          </span>

          <Button variant="outline" size="sm" asChild>
            <Link href={`/${activeSlug}?preview=1`} target="_blank">
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              Preview Undangan
            </Link>
          </Button>
        </div>
      </div>

      <Stepper
        steps={BUILDER_STEPS}
        currentStep={step}
        onStepClick={(s) => void goToStep(s)}
      />

      <Card className="border-gold/25 bg-white/90 p-6 sm:p-8">
        {/* STEP 1: PILIH TEMA */}
        {step === 1 ? (
          <div className="space-y-6">
            <div>
              <h2 className="font-heading text-2xl font-semibold text-charcoal">
                Langkah 1: Pilih Tema &amp; Paket
              </h2>
              <p className="mt-1 text-sm text-charcoal/70">
                Ganti suasana visual undangan Anda kapan saja tanpa kehilangan
                data yang sudah diisi.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              {themes.map((t) => {
                const active = themeId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setThemeId(t.id);
                      setColorPalette(
                        THEME_DEFAULT_PALETTE[t.slug] ?? "klasik-emas"
                      );
                    }}
                    className={cn(
                      "flex flex-col overflow-hidden rounded-2xl border text-left transition-all",
                      active
                        ? "border-gold bg-ivory ring-2 ring-gold/35"
                        : "border-gold/20 bg-white hover:border-gold/45"
                    )}
                  >
                    <div className="relative aspect-[3/4] w-full bg-sand/40">
                      <Image
                        src={t.previewImage}
                        alt={t.name}
                        fill
                        sizes="240px"
                        className="object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-heading text-xl font-semibold text-charcoal">
                          {t.name}
                        </span>
                        {active ? (
                          <Badge variant="success">Dipilih</Badge>
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs text-charcoal/65">
                        {t.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-gold/20 pt-6">
              <h3 className="font-heading text-xl font-semibold text-charcoal">
                Palet Warna Undangan (14 Pilihan Warna)
              </h3>
              <p className="mt-0.5 text-xs text-charcoal/65">
                Sesuaikan nuansa warna latar, kartu, dan tombol pada undangan Anda.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
                {COLOR_PALETTES.map((p) => {
                  const active = colorPalette === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setColorPalette(p.id)}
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

            <div className="border-t border-gold/20 pt-6">
              <h3 className="font-heading text-xl font-semibold text-charcoal">
                Paket Undangan Acuan
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {packages.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPackageId(p.id)}
                    className={cn(
                      "rounded-xl border p-4 text-left transition-colors",
                      packageId === p.id
                        ? "border-gold bg-sand/55"
                        : "border-gold/20 bg-white hover:bg-sand/25"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-heading text-xl font-semibold text-charcoal">
                        {p.name}
                      </span>
                      <span className="text-xs font-medium text-deep-green">
                        {formatRupiah(p.price)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-charcoal/65">
                      Maks. {p.maxPhotos} foto &bull; Aktif {p.durationMonths}{" "}
                      bulan
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {/* STEP 2: DATA MEMPELAI */}
        {step === 2 ? (
          <div className="space-y-8">
            <div>
              <h2 className="font-heading text-2xl font-semibold text-charcoal">
                Langkah 2: Profil Kedua Mempelai
              </h2>
              <p className="mt-1 text-sm text-charcoal/70">
                Tuliskan nama lengkap beserta gelar (bila ingin dicantumkan),
                nama panggilan, dan nama kedua orang tua.
              </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
              <div className="space-y-4 rounded-2xl border border-gold/20 bg-ivory/70 p-5">
                <h3 className="font-heading text-2xl font-semibold text-charcoal">
                  Mempelai Pria
                </h3>
                <SingleImageUploader
                  label="Foto Mempelai Pria"
                  value={couple.groomPhoto}
                  onChange={(url) =>
                    setCouple((prev) => ({ ...prev, groomPhoto: url }))
                  }
                />
                <div>
                  <Label htmlFor="groomName">Nama Lengkap</Label>
                  <Input
                    id="groomName"
                    placeholder="Contoh: Aras Pramudya, S.Ars."
                    value={couple.groomName}
                    onChange={(e) =>
                      setCouple((p) => ({ ...p, groomName: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="groomNick">Nama Panggilan</Label>
                  <Input
                    id="groomNick"
                    placeholder="Contoh: Aras"
                    value={couple.groomNick}
                    onChange={(e) =>
                      setCouple((p) => ({ ...p, groomNick: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="groomParents">Keterangan Orang Tua</Label>
                  <Input
                    id="groomParents"
                    placeholder="Putra pertama Bapak ... & Ibu ..."
                    value={couple.groomParents}
                    onChange={(e) =>
                      setCouple((p) => ({ ...p, groomParents: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="groomBio">Deskripsi Singkat (Opsional)</Label>
                  <Textarea
                    id="groomBio"
                    rows={2}
                    placeholder="Satu kalimat hangat mengenai mempelai pria"
                    value={couple.groomBio}
                    onChange={(e) =>
                      setCouple((p) => ({ ...p, groomBio: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="space-y-4 rounded-2xl border border-gold/20 bg-ivory/70 p-5">
                <h3 className="font-heading text-2xl font-semibold text-charcoal">
                  Mempelai Wanita
                </h3>
                <SingleImageUploader
                  label="Foto Mempelai Wanita"
                  value={couple.bridePhoto}
                  onChange={(url) =>
                    setCouple((prev) => ({ ...prev, bridePhoto: url }))
                  }
                />
                <div>
                  <Label htmlFor="brideName">Nama Lengkap</Label>
                  <Input
                    id="brideName"
                    placeholder="Contoh: Nadia Kusumawardhani, M.Psi."
                    value={couple.brideName}
                    onChange={(e) =>
                      setCouple((p) => ({ ...p, brideName: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="brideNick">Nama Panggilan</Label>
                  <Input
                    id="brideNick"
                    placeholder="Contoh: Nadia"
                    value={couple.brideNick}
                    onChange={(e) =>
                      setCouple((p) => ({ ...p, brideNick: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="brideParents">Keterangan Orang Tua</Label>
                  <Input
                    id="brideParents"
                    placeholder="Putri kedua Bapak ... & Ibu ..."
                    value={couple.brideParents}
                    onChange={(e) =>
                      setCouple((p) => ({ ...p, brideParents: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="brideBio">Deskripsi Singkat (Opsional)</Label>
                  <Textarea
                    id="brideBio"
                    rows={2}
                    placeholder="Satu kalimat hangat mengenai mempelai wanita"
                    value={couple.brideBio}
                    onChange={(e) =>
                      setCouple((p) => ({ ...p, brideBio: e.target.value }))
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* STEP 3: JADWAL ACARA */}
        {step === 3 ? (
          <div className="space-y-8">
            <div>
              <h2 className="font-heading text-2xl font-semibold text-charcoal">
                Langkah 3: Rangkaian Waktu &amp; Lokasi Acara
              </h2>
              <p className="mt-1 text-sm text-charcoal/70">
                Tanggal acara pertama akan menjadi acuan hitung mundur
                (countdown) pada halaman undangan.
              </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
              <div className="space-y-4 rounded-2xl border border-gold/20 bg-ivory/70 p-5">
                <h3 className="font-heading text-2xl font-semibold text-charcoal">
                  Akad Nikah / Pemberkatan
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="akadDate">Tanggal</Label>
                    <Input
                      id="akadDate"
                      type="date"
                      value={akad.date}
                      onChange={(e) =>
                        setAkad((p) => ({ ...p, date: e.target.value }))
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="akadTime">Jam Mulai</Label>
                    <Input
                      id="akadTime"
                      placeholder="08.00 WIB"
                      value={akad.startTime}
                      onChange={(e) =>
                        setAkad((p) => ({ ...p, startTime: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="akadEnd">Jam Selesai (Opsional)</Label>
                  <Input
                    id="akadEnd"
                    placeholder="10.00 WIB / Selesai"
                    value={akad.endTime}
                    onChange={(e) =>
                      setAkad((p) => ({ ...p, endTime: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="akadVenue">Nama Gedung / Tempat</Label>
                  <Input
                    id="akadVenue"
                    placeholder="Contoh: Masjid Agung / Gereja / Pendopo"
                    value={akad.venueName}
                    onChange={(e) =>
                      setAkad((p) => ({ ...p, venueName: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="akadAddr">Alamat Lengkap</Label>
                  <Textarea
                    id="akadAddr"
                    rows={3}
                    placeholder="Jalan, Kecamatan, Kota/Kabupaten"
                    value={akad.address}
                    onChange={(e) =>
                      setAkad((p) => ({ ...p, address: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="akadMaps">Tautan Google Maps</Label>
                  <Input
                    id="akadMaps"
                    type="url"
                    placeholder="https://maps.google.com/?q=..."
                    value={akad.mapsUrl}
                    onChange={(e) =>
                      setAkad((p) => ({ ...p, mapsUrl: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="space-y-4 rounded-2xl border border-gold/20 bg-ivory/70 p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-2xl font-semibold text-charcoal">
                    Resepsi Pernikahan
                  </h3>
                  <label className="inline-flex items-center gap-2 text-xs text-charcoal/80">
                    <input
                      type="checkbox"
                      checked={resepsi.enabled}
                      onChange={(e) =>
                        setResepsi((p) => ({ ...p, enabled: e.target.checked }))
                      }
                      className="h-4 w-4 accent-deep-green"
                    />
                    Tampilkan Resepsi
                  </label>
                </div>

                {resepsi.enabled ? (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="resDate">Tanggal</Label>
                        <Input
                          id="resDate"
                          type="date"
                          value={resepsi.date}
                          onChange={(e) =>
                            setResepsi((p) => ({ ...p, date: e.target.value }))
                          }
                        />
                      </div>
                      <div>
                        <Label htmlFor="resTime">Jam Mulai</Label>
                        <Input
                          id="resTime"
                          placeholder="11.00 WIB"
                          value={resepsi.startTime}
                          onChange={(e) =>
                            setResepsi((p) => ({
                              ...p,
                              startTime: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="resEnd">Jam Selesai (Opsional)</Label>
                      <Input
                        id="resEnd"
                        placeholder="14.00 WIB / Selesai"
                        value={resepsi.endTime}
                        onChange={(e) =>
                          setResepsi((p) => ({ ...p, endTime: e.target.value }))
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="resVenue">Nama Gedung / Tempat</Label>
                      <Input
                        id="resVenue"
                        placeholder="Nama aula atau lokasi resepsi"
                        value={resepsi.venueName}
                        onChange={(e) =>
                          setResepsi((p) => ({
                            ...p,
                            venueName: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="resAddr">Alamat Lengkap</Label>
                      <Textarea
                        id="resAddr"
                        rows={3}
                        placeholder="Jalan, Kecamatan, Kota/Kabupaten"
                        value={resepsi.address}
                        onChange={(e) =>
                          setResepsi((p) => ({ ...p, address: e.target.value }))
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="resMaps">Tautan Google Maps</Label>
                      <Input
                        id="resMaps"
                        type="url"
                        placeholder="https://maps.google.com/?q=..."
                        value={resepsi.mapsUrl}
                        onChange={(e) =>
                          setResepsi((p) => ({ ...p, mapsUrl: e.target.value }))
                        }
                      />
                    </div>
                  </>
                ) : (
                  <p className="py-8 text-center text-sm text-charcoal/60">
                    Bagian resepsi disembunyikan. Centang kembali jika ingin
                    menampilkan jadwal resepsi.
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 rounded-2xl border border-gold/20 bg-ivory/70 p-5 sm:grid-cols-2">
              <div>
                <Label htmlFor="dressCode">Dresscode Tamu (Opsional)</Label>
                <Input
                  id="dressCode"
                  placeholder="Contoh: Batik / Busana Pastel & Putih"
                  value={dressCode}
                  onChange={(e) => setDressCode(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="liveStreamUrl">
                  Tautan Live Streaming IG / YouTube / Zoom (Opsional)
                </Label>
                <Input
                  id="liveStreamUrl"
                  type="url"
                  placeholder="https://youtube.com/live/..."
                  value={liveStreamUrl}
                  onChange={(e) => setLiveStreamUrl(e.target.value)}
                />
              </div>
            </div>
          </div>
        ) : null}

        {/* STEP 4: GALERI FOTO */}
        {step === 4 ? (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-heading text-2xl font-semibold text-charcoal">
                  Langkah 4: Galeri Foto ({gallery.length} / {maxPhotos})
                </h2>
                <p className="mt-1 text-sm text-charcoal/70">
                  Unggah beberapa foto sekaligus dan geser (drag) kartu untuk
                  mengatur urutan tampil.
                </p>
              </div>

              <div>
                <input
                  ref={galleryInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleMultiGalleryUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={gallery.length >= maxPhotos}
                  isLoading={uploadingGallery}
                  onClick={() => galleryInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  Unggah Foto Galeri
                </Button>
              </div>
            </div>

            {gallery.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gold/40 bg-ivory/60 py-12 text-center text-sm text-charcoal/65">
                Belum ada foto galeri. Anda dapat mengunggah hingga {maxPhotos}{" "}
                foto sesuai paket pilihan.
              </div>
            ) : (
              <Reorder.Group
                axis="y"
                values={gallery}
                onReorder={setGallery}
                className="space-y-3"
              >
                {gallery.map((item, idx) => (
                  <Reorder.Item
                    key={item.key}
                    value={item}
                    className="flex cursor-grab items-center gap-4 rounded-2xl border border-gold/25 bg-ivory p-3 active:cursor-grabbing"
                  >
                    <GripVertical
                      className="h-5 w-5 shrink-0 text-charcoal/40"
                      aria-hidden="true"
                    />
                    <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-gold/25 bg-sand">
                      <Image
                        src={item.url}
                        alt={item.caption || `Foto galeri ${idx + 1}`}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <Input
                        placeholder={`Keterangan singkat foto #${idx + 1} (opsional)`}
                        value={item.caption}
                        onChange={(e) => {
                          const val = e.target.value;
                          setGallery((prev) =>
                            prev.map((p) =>
                              p.key === item.key ? { ...p, caption: val } : p
                            )
                          );
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      aria-label={`Hapus foto ${idx + 1}`}
                      onClick={() =>
                        setGallery((prev) =>
                          prev.filter((p) => p.key !== item.key)
                        )
                      }
                      className="rounded-lg p-2 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </Reorder.Item>
                ))}
              </Reorder.Group>
            )}
          </div>
        ) : null}

        {/* STEP 5: LOVE STORY */}
        {step === 5 ? (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-heading text-2xl font-semibold text-charcoal">
                  Langkah 5: Kisah Perjalanan Cinta (Opsional)
                </h2>
                <p className="mt-1 text-sm text-charcoal/70">
                  Bagikan momen singkat pertemuan hingga lamaran. Kosongkan jika
                  tidak ingin ditampilkan.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setLoveStories((prev) => [
                    ...prev,
                    {
                      key: `${Date.now()}-${prev.length}`,
                      title: "",
                      date: "",
                      body: "",
                    },
                  ])
                }
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Tambah Momen
              </Button>
            </div>

            {loveStories.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gold/35 bg-ivory/60 py-10 text-center text-sm text-charcoal/65">
                Belum ada timeline cerita. Klik &ldquo;Tambah Momen&rdquo; bila
                ingin menyertakan kisah perjalanan Anda.
              </div>
            ) : (
              <div className="space-y-4">
                {loveStories.map((story, idx) => (
                  <div
                    key={story.key}
                    className="space-y-3 rounded-2xl border border-gold/25 bg-ivory/75 p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-gold">
                        Momen #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setLoveStories((prev) =>
                            prev.filter((s) => s.key !== story.key)
                          )
                        }
                        className="text-xs text-red-700 hover:underline"
                      >
                        Hapus
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <Label>Judul Momen</Label>
                        <Input
                          placeholder="Contoh: Pertemuan Pertama"
                          value={story.title}
                          onChange={(e) => {
                            const v = e.target.value;
                            setLoveStories((prev) =>
                              prev.map((s) =>
                                s.key === story.key ? { ...s, title: v } : s
                              )
                            );
                          }}
                        />
                      </div>
                      <div>
                        <Label>Waktu / Bulan &amp; Tahun</Label>
                        <Input
                          placeholder="Contoh: Oktober 2023"
                          value={story.date}
                          onChange={(e) => {
                            const v = e.target.value;
                            setLoveStories((prev) =>
                              prev.map((s) =>
                                s.key === story.key ? { ...s, date: v } : s
                              )
                            );
                          }}
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Cerita Singkat</Label>
                      <Textarea
                        rows={2}
                        placeholder="Tuliskan kisah singkat momen tersebut..."
                        value={story.body}
                        onChange={(e) => {
                          const v = e.target.value;
                          setLoveStories((prev) =>
                            prev.map((s) =>
                              s.key === story.key ? { ...s, body: v } : s
                            )
                          );
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Interactive Mini-Games & Quiz Editor */}
            <div className="mt-8 space-y-4 border-t border-gold/25 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-heading text-2xl font-semibold text-charcoal">
                    Mini-Game Interaktif &amp; Kuis Mempelai
                  </h3>
                  <p className="text-xs text-charcoal/70">
                    Tamu dapat memainkan Kuis Kenal Mempelai dan game Tangkap
                    Buket Bunga beserta Papan Skor di undangan Anda.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 rounded-xl border border-gold/30 bg-ivory px-3.5 py-2 text-xs font-medium text-charcoal">
                  <input
                    type="checkbox"
                    checked={enableGame}
                    onChange={(e) => setEnableGame(e.target.checked)}
                    className="h-4 w-4 accent-deep-green"
                  />
                  Aktifkan Game di Undangan
                </label>
              </div>

              {enableGame ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={quizQuestions.length >= 6}
                      onClick={() =>
                        setQuizQuestions((prev) => [
                          ...prev,
                          {
                            question: "",
                            options: ["", "", ""],
                            answerIndex: 0,
                          },
                        ])
                      }
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tambah Pertanyaan Kuis
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setQuizQuestions(
                          getDefaultQuizQuestions(
                            couple.groomNick || "Mempelai Pria",
                            couple.brideNick || "Mempelai Wanita"
                          )
                        )
                      }
                    >
                      Isi Contoh Pertanyaan
                    </Button>
                  </div>

                  {quizQuestions.map((q, qIdx) => (
                    <div
                      key={qIdx}
                      className="space-y-3 rounded-2xl border border-gold/25 bg-ivory/75 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-gold">
                          Pertanyaan Kuis #{qIdx + 1}
                        </span>
                        {quizQuestions.length > 1 ? (
                          <button
                            type="button"
                            onClick={() =>
                              setQuizQuestions((prev) =>
                                prev.filter((_, idx) => idx !== qIdx)
                              )
                            }
                            className="text-xs text-red-700 hover:underline"
                          >
                            Hapus
                          </button>
                        ) : null}
                      </div>

                      <Input
                        placeholder="Contoh: Di kota mana kami pertama kali bertemu?"
                        value={q.question}
                        onChange={(e) => {
                          const val = e.target.value;
                          setQuizQuestions((prev) =>
                            prev.map((item, idx) =>
                              idx === qIdx ? { ...item, question: val } : item
                            )
                          );
                        }}
                      />

                      <div className="grid gap-2.5 sm:grid-cols-3">
                        {[0, 1, 2].map((optIdx) => (
                          <div key={optIdx} className="space-y-1">
                            <label className="inline-flex items-center gap-1.5 text-xs text-charcoal/75">
                              <input
                                type="radio"
                                name={`quiz-ans-${qIdx}`}
                                checked={q.answerIndex === optIdx}
                                onChange={() =>
                                  setQuizQuestions((prev) =>
                                    prev.map((item, idx) =>
                                      idx === qIdx
                                        ? { ...item, answerIndex: optIdx }
                                        : item
                                    )
                                  )
                                }
                                className="accent-deep-green"
                              />
                              Opsi {optIdx + 1}{" "}
                              {q.answerIndex === optIdx ? "(Benar)" : ""}
                            </label>
                            <Input
                              placeholder={`Pilihan jawaban ${optIdx + 1}`}
                              value={q.options[optIdx] ?? ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                setQuizQuestions((prev) =>
                                  prev.map((item, idx) => {
                                    if (idx !== qIdx) return item;
                                    const nextOpts: [string, string, string] = [
                                      ...item.options,
                                    ];
                                    nextOpts[optIdx] = val;
                                    return { ...item, options: nextOpts };
                                  })
                                );
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* STEP 6: AMPLOP DIGITAL */}
        {step === 6 ? (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-heading text-2xl font-semibold text-charcoal">
                  Langkah 6: Amplop Digital, QR &amp; Alamat Kado
                </h2>
                <p className="mt-1 text-sm text-charcoal/70">
                  Tambahkan rekening bank, e-wallet, atau alamat rumah penerima
                  kado pernikahan.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setGiftAccounts((prev) => [
                      ...prev,
                      {
                        key: `${Date.now()}-${prev.length}`,
                        type: "BANK",
                        provider: "",
                        accountName: "",
                        accountNumber: "",
                        qrUrl: null,
                      },
                    ])
                  }
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Tambah Rekening / E-Wallet
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setGiftAccounts((prev) => [
                      ...prev,
                      {
                        key: `${Date.now()}-${prev.length}`,
                        type: "BANK",
                        provider: "Alamat Kirim Kado",
                        accountName:
                          couple.brideName || couple.groomName || "Mempelai",
                        accountNumber: "",
                        qrUrl: null,
                      },
                    ])
                  }
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Alamat Kirim Kado
                </Button>
              </div>
            </div>

            {giftAccounts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gold/35 bg-ivory/60 py-10 text-center text-sm text-charcoal/65">
                Belum ada rekening amplop digital yang ditambahkan.
              </div>
            ) : (
              <div className="space-y-5">
                {giftAccounts.map((acc, idx) => (
                  <div
                    key={acc.key}
                    className="space-y-4 rounded-2xl border border-gold/25 bg-ivory/75 p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-gold">
                        Rekening #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setGiftAccounts((prev) =>
                            prev.filter((a) => a.key !== acc.key)
                          )
                        }
                        className="text-xs text-red-700 hover:underline"
                      >
                        Hapus
                      </button>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <Label>Jenis</Label>
                        <select
                          value={acc.type}
                          onChange={(e) => {
                            const v =
                              e.target.value === "EWALLET" ? "EWALLET" : "BANK";
                            setGiftAccounts((prev) =>
                              prev.map((a) =>
                                a.key === acc.key ? { ...a, type: v } : a
                              )
                            );
                          }}
                          className="flex h-11 w-full rounded-xl border border-gold/35 bg-white px-3.5 text-sm text-charcoal"
                        >
                          <option value="BANK">Rekening Bank</option>
                          <option value="EWALLET">E-Wallet / QRIS</option>
                        </select>
                      </div>
                      <div>
                        <Label>Nama Bank / Penyedia</Label>
                        <Input
                          placeholder="Contoh: BCA / Mandiri / GoPay"
                          value={acc.provider}
                          onChange={(e) => {
                            const v = e.target.value;
                            setGiftAccounts((prev) =>
                              prev.map((a) =>
                                a.key === acc.key ? { ...a, provider: v } : a
                              )
                            );
                          }}
                        />
                      </div>
                      <div>
                        <Label>Nomor Rekening / Nomor Akun</Label>
                        <Input
                          placeholder="Contoh: 8420917362"
                          value={acc.accountNumber}
                          onChange={(e) => {
                            const v = e.target.value;
                            setGiftAccounts((prev) =>
                              prev.map((a) =>
                                a.key === acc.key
                                  ? { ...a, accountNumber: v }
                                  : a
                              )
                            );
                          }}
                        />
                      </div>
                      <div>
                        <Label>Atas Nama Pemilik</Label>
                        <Input
                          placeholder="Nama sesuai buku tabungan"
                          value={acc.accountName}
                          onChange={(e) => {
                            const v = e.target.value;
                            setGiftAccounts((prev) =>
                              prev.map((a) =>
                                a.key === acc.key ? { ...a, accountName: v } : a
                              )
                            );
                          }}
                        />
                      </div>
                    </div>

                    <SingleImageUploader
                      label="Kode QR (Opsional)"
                      aspectClass="aspect-square w-28"
                      value={acc.qrUrl}
                      onChange={(url) =>
                        setGiftAccounts((prev) =>
                          prev.map((a) =>
                            a.key === acc.key ? { ...a, qrUrl: url } : a
                          )
                        )
                      }
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Interactive Mini-Games & Quiz Editor */}
            <div className="mt-8 space-y-4 border-t border-gold/25 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-heading text-2xl font-semibold text-charcoal">
                    Mini-Game Interaktif &amp; Kuis Mempelai
                  </h3>
                  <p className="text-xs text-charcoal/70">
                    Tamu dapat memainkan Kuis Kenal Mempelai dan game Tangkap
                    Buket Bunga beserta Papan Skor di undangan Anda.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 rounded-xl border border-gold/30 bg-ivory px-3.5 py-2 text-xs font-medium text-charcoal">
                  <input
                    type="checkbox"
                    checked={enableGame}
                    onChange={(e) => setEnableGame(e.target.checked)}
                    className="h-4 w-4 accent-deep-green"
                  />
                  Aktifkan Game di Undangan
                </label>
              </div>

              {enableGame ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={quizQuestions.length >= 6}
                      onClick={() =>
                        setQuizQuestions((prev) => [
                          ...prev,
                          {
                            question: "",
                            options: ["", "", ""],
                            answerIndex: 0,
                          },
                        ])
                      }
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tambah Pertanyaan Kuis
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setQuizQuestions(
                          getDefaultQuizQuestions(
                            couple.groomNick || "Mempelai Pria",
                            couple.brideNick || "Mempelai Wanita"
                          )
                        )
                      }
                    >
                      Isi Contoh Pertanyaan
                    </Button>
                  </div>

                  {quizQuestions.map((q, qIdx) => (
                    <div
                      key={qIdx}
                      className="space-y-3 rounded-2xl border border-gold/25 bg-ivory/75 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-gold">
                          Pertanyaan Kuis #{qIdx + 1}
                        </span>
                        {quizQuestions.length > 1 ? (
                          <button
                            type="button"
                            onClick={() =>
                              setQuizQuestions((prev) =>
                                prev.filter((_, idx) => idx !== qIdx)
                              )
                            }
                            className="text-xs text-red-700 hover:underline"
                          >
                            Hapus
                          </button>
                        ) : null}
                      </div>

                      <Input
                        placeholder="Contoh: Di kota mana kami pertama kali bertemu?"
                        value={q.question}
                        onChange={(e) => {
                          const val = e.target.value;
                          setQuizQuestions((prev) =>
                            prev.map((item, idx) =>
                              idx === qIdx ? { ...item, question: val } : item
                            )
                          );
                        }}
                      />

                      <div className="grid gap-2.5 sm:grid-cols-3">
                        {[0, 1, 2].map((optIdx) => (
                          <div key={optIdx} className="space-y-1">
                            <label className="inline-flex items-center gap-1.5 text-xs text-charcoal/75">
                              <input
                                type="radio"
                                name={`quiz-ans-${qIdx}`}
                                checked={q.answerIndex === optIdx}
                                onChange={() =>
                                  setQuizQuestions((prev) =>
                                    prev.map((item, idx) =>
                                      idx === qIdx
                                        ? { ...item, answerIndex: optIdx }
                                        : item
                                    )
                                  )
                                }
                                className="accent-deep-green"
                              />
                              Opsi {optIdx + 1}{" "}
                              {q.answerIndex === optIdx ? "(Benar)" : ""}
                            </label>
                            <Input
                              placeholder={`Pilihan jawaban ${optIdx + 1}`}
                              value={q.options[optIdx] ?? ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                setQuizQuestions((prev) =>
                                  prev.map((item, idx) => {
                                    if (idx !== qIdx) return item;
                                    const nextOpts: [string, string, string] = [
                                      ...item.options,
                                    ];
                                    nextOpts[optIdx] = val;
                                    return { ...item, options: nextOpts };
                                  })
                                );
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* STEP 7: MUSIK LATAR */}
        {step === 7 ? (
          <div className="space-y-6">
            <div>
              <h2 className="font-heading text-2xl font-semibold text-charcoal">
                Langkah 7: Musik Latar Undangan
              </h2>
              <p className="mt-1 text-sm text-charcoal/70">
                Musik akan mulai mengalun lembut setelah tamu menekan tombol
                &ldquo;Buka Undangan&rdquo;.
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setMusicUrl(null)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border p-4 text-left text-sm",
                  musicUrl === null
                    ? "border-gold bg-sand/55 font-medium"
                    : "border-gold/20 bg-white"
                )}
              >
                <span>Tanpa Musik Latar</span>
                {musicUrl === null ? (
                  <Badge variant="success">Aktif</Badge>
                ) : null}
              </button>

              {BUILT_IN_MUSIC.map((track) => {
                const selected = musicUrl === track.url;
                return (
                  <div
                    key={track.id}
                    className={cn(
                      "flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-center",
                      selected
                        ? "border-gold bg-sand/55"
                        : "border-gold/20 bg-white"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setMusicUrl(track.url)}
                      className="flex-1 text-left"
                    >
                      <p className="text-sm font-medium text-charcoal">
                        {track.title}
                      </p>
                      <p className="text-xs text-charcoal/60">
                        Koleksi instrumen bawaan Abadikan Momen
                      </p>
                    </button>
                    <div className="flex items-center gap-3">
                      <audio
                        controls
                        preload="none"
                        src={track.url}
                        className="h-8 w-44"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant={selected ? "primary" : "outline"}
                        onClick={() => setMusicUrl(track.url)}
                      >
                        {selected ? "Terpilih" : "Pilih"}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl border border-gold/25 bg-ivory/75 p-5">
              <p className="text-sm font-medium text-charcoal">
                Atau Gunakan Lagu Pilihan Sendiri
              </p>
              <p className="mt-0.5 text-xs text-charcoal/65">
                Unggah potongan berkas MP3 berukuran ringan agar undangan tetap
                cepat dibuka tamu.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <AudioUploader onUploaded={(url) => setMusicUrl(url)} />
                {musicUrl &&
                !BUILT_IN_MUSIC.some((item) => item.url === musicUrl) ? (
                  <div className="flex items-center gap-2">
                    <Badge variant="gold">MP3 Kustom Terpilih</Badge>
                    <audio
                      controls
                      preload="none"
                      src={musicUrl}
                      className="h-8 w-44"
                    />
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {/* STEP 8: PENGATURAN & AKTIVASI */}
        {step === 8 ? (
          <div className="space-y-8">
            <div>
              <h2 className="font-heading text-2xl font-semibold text-charcoal">
                Langkah 8: Tautan, Salam, &amp; Aktivasi
              </h2>
              <p className="mt-1 text-sm text-charcoal/70">
                Sesuaikan alamat tautan unik, sapaan pembuka, lalu pratinjau
                undangan sebelum mengaktifkan paket.
              </p>
            </div>

            <div className="space-y-4 rounded-2xl border border-gold/25 bg-ivory/75 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label htmlFor="slugInput" className="mb-0">
                  Alamat Tautan Unik (Slug)
                </Label>
                {couple.groomNick && couple.brideNick ? (
                  <button
                    type="button"
                    onClick={() =>
                      setSlug(
                        slugify(`${couple.groomNick}-dan-${couple.brideNick}`)
                      )
                    }
                    className="text-xs font-medium text-deep-green underline decoration-gold underline-offset-4"
                  >
                    Gunakan &ldquo;
                    {slugify(`${couple.groomNick}-dan-${couple.brideNick}`)}
                    &rdquo;
                  </button>
                ) : null}
              </div>

              <div className="flex items-center rounded-xl border border-gold/35 bg-white px-3.5">
                <span className="select-none text-xs text-charcoal/55 sm:text-sm">
                  {SITE_DOMAIN}/
                </span>
                <input
                  id="slugInput"
                  value={slug}
                  onChange={(e) =>
                    setSlug(
                      e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9-]/g, "-")
                        .replace(/-+/g, "-")
                    )
                  }
                  className="h-11 flex-1 bg-transparent px-1 text-sm font-medium text-charcoal focus:outline-none"
                />
              </div>

              <p
                className={cn(
                  "text-xs",
                  slugCheck.checking
                    ? "text-charcoal/60"
                    : slugCheck.available
                      ? "text-deep-green"
                      : "text-red-700"
                )}
              >
                {slugCheck.checking
                  ? "Memeriksa ketersediaan tautan..."
                  : slugCheck.message}
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <Label>Jenis Salam Pembuka</Label>
                <div className="grid gap-3 sm:grid-cols-3">
                  {(["ISLAMI", "UMUM", "KRISTIANI"] as const).map((kind) => {
                    const preset = SALUTATION_PRESETS[kind];
                    const active = salutation === kind;
                    return (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => {
                          setSalutation(kind);
                          setOpeningText(preset.openings[0]);
                          setClosingText(preset.closings[0]);
                        }}
                        className={cn(
                          "rounded-xl border p-3.5 text-left transition-colors",
                          active
                            ? "border-gold bg-sand/60"
                            : "border-gold/20 bg-white hover:bg-sand/25"
                        )}
                      >
                        <p className="font-heading text-lg font-semibold text-charcoal">
                          {preset.label}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-xs text-charcoal/65">
                          {preset.greeting}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <Label htmlFor="openingText" className="mb-0">
                    Kalimat Pembuka Undangan
                  </Label>
                  <div className="flex gap-2">
                    {SALUTATION_PRESETS[salutation].openings.map((txt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setOpeningText(txt)}
                        className="text-xs text-deep-green underline decoration-gold/60"
                      >
                        Pilihan {idx + 1}
                      </button>
                    ))}
                  </div>
                </div>
                <Textarea
                  id="openingText"
                  rows={3}
                  value={openingText}
                  onChange={(e) => setOpeningText(e.target.value)}
                />
              </div>

              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <Label htmlFor="closingText" className="mb-0">
                    Kalimat Penutup &amp; Terima Kasih
                  </Label>
                  <div className="flex gap-2">
                    {SALUTATION_PRESETS[salutation].closings.map((txt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setClosingText(txt)}
                        className="text-xs text-deep-green underline decoration-gold/60"
                      >
                        Pilihan {idx + 1}
                      </button>
                    ))}
                  </div>
                </div>
                <Textarea
                  id="closingText"
                  rows={3}
                  value={closingText}
                  onChange={(e) => setClosingText(e.target.value)}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-gold/40 bg-sand/45 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-heading text-2xl font-semibold text-charcoal">
                  Publikasi &amp; Aktivasi Paket
                </h3>
                <Badge
                  variant={
                    initialData.status === "AKTIF" ? "success" : "warning"
                  }
                >
                  Status: {initialData.status.replace("_", " ")}
                </Badge>
              </div>

              {initialData.status === "AKTIF" ? (
                <p className="mt-2 text-sm text-charcoal/75">
                  Undangan Anda sudah aktif dan dapat diakses publik tanpa
                  watermark melalui{" "}
                  <Link
                    href={`/${activeSlug}`}
                    target="_blank"
                    className="font-medium text-deep-green underline"
                  >
                    /{activeSlug}
                  </Link>
                  .
                </p>
              ) : (
                <>
                  <p className="mt-2 text-sm text-charcoal/75">
                    Pilih paket aktivasi untuk menghilangkan watermark pratinjau
                    dan membuka akses publik bagi seluruh tamu undangan.
                    Transfer pembayaran ke:{" "}
                    <strong className="text-charcoal">{paymentAccounts}</strong>
                    .
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <select
                      value={packageId}
                      onChange={(e) => setPackageId(e.target.value)}
                      className="h-11 rounded-xl border border-gold/35 bg-white px-3.5 text-sm font-medium text-charcoal"
                    >
                      {packages.map((p) => (
                        <option key={p.id} value={p.id}>
                          Paket {p.name} — {formatRupiah(p.price)} (
                          {p.durationMonths} bulan)
                        </option>
                      ))}
                    </select>

                    <Button
                      type="button"
                      variant="primary"
                      isLoading={ordering}
                      onClick={handleSubmitOrder}
                    >
                      Ajukan Aktivasi &amp; Konfirmasi via WhatsApp
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        ) : null}

        {/* STEP FOOTER NAVIGATION */}
        <div className="mt-8 flex items-center justify-between border-t border-gold/20 pt-6">
          <Button
            type="button"
            variant="outline"
            disabled={step <= 1}
            onClick={() => void goToStep(Math.max(1, step - 1))}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Sebelumnya
          </Button>

          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="secondary"
              onClick={async () => {
                const ok = await persistStep(step, true);
                if (ok) {
                  toast({
                    title: "Draf langkah ini disimpan",
                    variant: "success",
                  });
                }
              }}
            >
              Simpan Draf
            </Button>

            {step < 8 ? (
              <Button
                type="button"
                variant="primary"
                onClick={() => void goToStep(Math.min(8, step + 1))}
              >
                Simpan &amp; Lanjut
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : null}
          </div>
        </div>
      </Card>
    </div>
  );
}
