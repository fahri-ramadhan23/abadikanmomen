"use client";

import * as React from "react";
import Link from "next/link";
import { COLOR_PALETTES } from "@/lib/palettes";
import { buildWhatsAppUrl } from "@/lib/constants";

const SIMULATOR_PRESETS = [
  {
    themeSlug: "jawa-keraton",
    label: "Jawa Keraton",
    paletteId: "sogan-keraton",
    subtitle: "Pawiwahan Agung",
  },
  {
    themeSlug: "rona-blush",
    label: "Rose Blush",
    paletteId: "rona-blush",
    subtitle: "The Wedding Of",
  },
  {
    themeSlug: "kubah-zamrud",
    label: "Islami Zamrud",
    paletteId: "emerald-zamrud",
    subtitle: "Walimatul ’Urs",
  },
  {
    themeSlug: "malam-keemasan",
    label: "Ballroom Malam",
    paletteId: "malam-keemasan",
    subtitle: "Evening Reception",
  },
  {
    themeSlug: "minang-songket",
    label: "Minang Songket",
    paletteId: "songket-emas",
    subtitle: "Baralek Gadang",
  },
  {
    themeSlug: "biru-samudra",
    label: "Dusty Blue",
    paletteId: "biru-samudra",
    subtitle: "Perayaan Cinta",
  },
] as const;

export function LiveCoverSimulator({ waNumber }: { waNumber: string }) {
  const [groom, setGroom] = React.useState("Aras");
  const [bride, setBride] = React.useState("Nadia");
  const [guest, setGuest] = React.useState("Ibu Hj. Ratna & Keluarga");
  const [activeIdx, setActiveIdx] = React.useState(0);

  const activePreset = SIMULATOR_PRESETS[activeIdx] ?? SIMULATOR_PRESETS[0];
  const palette =
    COLOR_PALETTES.find((p) => p.id === activePreset.paletteId) ??
    COLOR_PALETTES[0]!;

  const safeGroom = groom.trim() || "Mempelai";
  const safeBride = bride.trim() || "Pasangan";
  const safeGuest = guest.trim() || "Tamu Kehormatan";
  const initials = `${safeGroom[0]?.toUpperCase() ?? "A"} & ${safeBride[0]?.toUpperCase() ?? "N"}`;

  const orderWaHref = buildWhatsAppUrl(
    `Halo Abadikan Momen, saya ingin memesan undangan pernikahan untuk *${safeGroom} & ${safeBride}* dengan gaya *${activePreset.label}*. Mohon info selanjutnya.`,
    waNumber
  );

  return (
    <div className="grid items-center gap-8 rounded-3xl border border-gold/30 bg-white/90 p-6 shadow-soft sm:p-8 lg:grid-cols-12">
      {/* Controls */}
      <div className="space-y-5 lg:col-span-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            Studio Coba Langsung
          </p>
          <h2 className="mt-1.5 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
            Ketik Nama Anda &amp; Lihat Hasilnya Detik Ini Juga
          </h2>
          <p className="mt-1.5 text-sm text-charcoal/70">
            Coba ganti nama panggilan mempelai, nama tamu di sampul, serta
            suasana adat atau modern sebelum mendaftar.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sim-groom"
              className="mb-1 block text-xs font-medium text-charcoal/80"
            >
              Nama Panggilan Pria
            </label>
            <input
              id="sim-groom"
              type="text"
              maxLength={24}
              value={groom}
              onChange={(e) => setGroom(e.target.value)}
              className="h-10 w-full rounded-xl border border-gold/35 bg-ivory/70 px-3 text-sm text-charcoal focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="sim-bride"
              className="mb-1 block text-xs font-medium text-charcoal/80"
            >
              Nama Panggilan Wanita
            </label>
            <input
              id="sim-bride"
              type="text"
              maxLength={24}
              value={bride}
              onChange={(e) => setBride(e.target.value)}
              className="h-10 w-full rounded-xl border border-gold/35 bg-ivory/70 px-3 text-sm text-charcoal focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="sim-guest"
            className="mb-1 block text-xs font-medium text-charcoal/80"
          >
            Contoh Nama Tamu di Sampul
          </label>
          <input
            id="sim-guest"
            type="text"
            maxLength={45}
            value={guest}
            onChange={(e) => setGuest(e.target.value)}
            className="h-10 w-full rounded-xl border border-gold/35 bg-ivory/70 px-3 text-sm text-charcoal focus:border-gold focus:outline-none"
          />
        </div>

        <div>
          <p className="mb-2 text-xs font-medium text-charcoal/80">
            Pilih Nuansa Adat / Modern:
          </p>
          <div className="flex flex-wrap gap-2">
            {SIMULATOR_PRESETS.map((preset, idx) => {
              const p = COLOR_PALETTES.find((c) => c.id === preset.paletteId);
              const active = idx === activeIdx;
              return (
                <button
                  key={preset.themeSlug}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? "border-charcoal bg-charcoal text-ivory shadow-sm"
                      : "border-gold/30 bg-ivory text-charcoal hover:bg-sand/60"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-white/40"
                    style={{ backgroundColor: p?.accent ?? "#B8935A" }}
                  />
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href={orderWaHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-deep-green px-5 text-xs font-medium text-ivory shadow-sm hover:bg-deep-green/90 sm:text-sm"
          >
            Pesan Desain Ini (Mulai Rp49.000)
          </a>
          <Link
            href={`/demo/${activePreset.themeSlug}?to=${encodeURIComponent(safeGuest)}`}
            className="inline-flex h-11 items-center justify-center rounded-xl border border-gold/45 px-4 text-xs font-medium text-charcoal hover:bg-sand/60 sm:text-sm"
          >
            Buka Demo Penuh &rarr;
          </Link>
        </div>
      </div>

      {/* Live Bespoke Phone Preview */}
      <div className="flex justify-center lg:col-span-6">
        <div className="w-full max-w-[315px] rounded-[2.6rem] border-[6px] border-charcoal bg-charcoal p-2.5 shadow-soft">
          <div className="mx-auto mb-2 h-1.5 w-16 rounded-full bg-ivory/25" />
          <div
            style={{
              backgroundColor: palette.bg,
              color: palette.text,
              borderColor: palette.border,
            }}
            className="rounded-[2rem] border px-6 py-9 text-center transition-colors duration-300"
          >
            <span
              style={{
                backgroundColor: palette.surface,
                color: palette.accent,
              }}
              className="inline-block rounded-full px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.24em]"
            >
              {activePreset.subtitle}
            </span>

            <div
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
                color: palette.accent,
              }}
              className="mx-auto my-5 flex h-20 w-20 items-center justify-center rounded-full border font-heading text-2xl font-semibold"
            >
              {initials}
            </div>

            <h3 className="font-heading text-3xl font-semibold leading-tight">
              {safeGroom} &amp; {safeBride}
            </h3>

            <div
              style={{ backgroundColor: palette.accent }}
              className="mx-auto my-3 h-px w-16 opacity-45"
            />
            <p style={{ color: palette.muted }} className="text-xs">
              Sabtu, 14 Februari 2027
            </p>

            <div
              style={{
                backgroundColor: palette.card,
                borderColor: palette.border,
              }}
              className="mt-5 rounded-2xl border px-4 py-3"
            >
              <p style={{ color: palette.muted }} className="text-[11px]">
                Kepada Yth. Bapak/Ibu/Saudara/i
              </p>
              <p className="mt-0.5 truncate font-heading text-lg font-semibold">
                {safeGuest}
              </p>
            </div>

            <Link
              href={`/demo/${activePreset.themeSlug}?to=${encodeURIComponent(safeGuest)}`}
              style={{
                backgroundColor: palette.primary,
                color: palette.primaryFg,
              }}
              className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-full px-5 text-xs font-medium uppercase tracking-widest transition-opacity hover:opacity-90"
            >
              Buka Undangan
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
