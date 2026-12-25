"use client";

import * as React from "react";
import { CalendarPlus, QrCode, Shirt, Video } from "lucide-react";
import type { ColorPaletteOption } from "@/lib/palettes";
import { SALUTATION_PRESETS } from "@/lib/constants";

export function buildGoogleCalendarUrl(input: {
  title: string;
  dateIso: string;
  venueName: string;
  address: string;
}): string {
  const d = new Date(input.dateIso);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const start = `${yyyy}${mm}${dd}T010000Z`;
  const end = `${yyyy}${mm}${dd}T070000Z`;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: input.title,
    dates: `${start}/${end}`,
    details: `Acara Pernikahan di ${input.venueName}`,
    location: `${input.venueName}, ${input.address}`,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function AddToCalendarLink({
  title,
  dateIso,
  venueName,
  address,
  palette,
}: {
  title: string;
  dateIso: string;
  venueName: string;
  address: string;
  palette: ColorPaletteOption;
}) {
  const url = buildGoogleCalendarUrl({ title, dateIso, venueName, address });
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        borderColor: palette.border,
        color: palette.text,
      }}
      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-opacity hover:opacity-80"
    >
      <CalendarPlus className="h-3.5 w-3.5" style={{ color: palette.accent }} />
      Simpan Kalender
    </a>
  );
}

export function SacredQuoteSection({
  salutation,
  palette,
}: {
  salutation: "ISLAMI" | "UMUM" | "KRISTIANI";
  palette: ColorPaletteOption;
}) {
  const preset = SALUTATION_PRESETS[salutation];
  return (
    <div
      style={{
        backgroundColor: palette.surface,
        borderColor: palette.border,
        color: palette.text,
      }}
      className="mx-auto mt-10 max-w-2xl rounded-2xl border px-6 py-6 text-center"
    >
      <p className="font-heading text-lg italic leading-relaxed sm:text-xl">
        {preset.quote}
      </p>
      <p
        style={{ color: palette.accent }}
        className="mt-2.5 text-xs font-semibold uppercase tracking-[0.22em]"
      >
        &mdash; {preset.quoteSource}
      </p>
    </div>
  );
}

function computeGuestCode(slug: string, guestName: string): string {
  const raw = `${slug}:${guestName.toLowerCase().trim()}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash * 31 + raw.charCodeAt(i)) >>> 0;
  }
  return `AM-${String(hash % 9000 + 1000)}`;
}

export function GuestCheckInPass({
  slug,
  guestName,
  coupleShort,
  eventDateLabel,
  palette,
}: {
  slug: string;
  guestName: string;
  coupleShort: string;
  eventDateLabel?: string;
  palette: ColorPaletteOption;
}) {
  const [open, setOpen] = React.useState(false);
  const code = computeGuestCode(slug, guestName);

  // Deterministic 5x5 symmetric visual matrix based on code
  const cells = Array.from({ length: 25 }, (_, idx) => {
    const r = Math.floor(idx / 5);
    const c = idx % 5;
    const mirrorC = c > 2 ? 4 - c : c;
    return (code.charCodeAt((r + mirrorC) % code.length) + r * 3 + mirrorC) % 2 === 0;
  });

  return (
    <div className="mx-auto mt-8 max-w-md text-center">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          borderColor: palette.border,
          backgroundColor: palette.card,
          color: palette.text,
        }}
        className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-medium shadow-sm transition-transform hover:-translate-y-0.5"
      >
        <QrCode className="h-4 w-4" style={{ color: palette.accent }} />
        {open ? "Tutup Kartu Akses Meja Tamu" : "Tampilkan Kartu Akses Tamu (Check-in)"}
      </button>

      {open ? (
        <div
          style={{
            backgroundColor: palette.card,
            borderColor: palette.border,
            color: palette.text,
          }}
          className="mt-3 rounded-3xl border-2 p-6 shadow-soft"
        >
          <p
            style={{ color: palette.accent }}
            className="text-[10px] font-semibold uppercase tracking-[0.26em]"
          >
            Pas Buku Tamu Digital &bull; {coupleShort}
          </p>
          <p className="mt-1.5 font-heading text-2xl font-semibold">
            {guestName}
          </p>
          {eventDateLabel ? (
            <p className="mt-0.5 text-xs opacity-70">{eventDateLabel}</p>
          ) : null}

          <div
            aria-hidden="true"
            style={{
              borderColor: palette.border,
              backgroundColor: "#FFFFFF",
            }}
            className="mx-auto my-4 grid h-28 w-28 grid-cols-5 gap-1 rounded-2xl border p-3"
          >
            {cells.map((filled, idx) => (
              <span
                key={idx}
                style={{
                  backgroundColor: filled ? "#24211E" : "transparent",
                }}
                className="rounded-[2px]"
              />
            ))}
          </div>

          <p className="font-mono text-sm font-semibold tracking-widest">
            KODE TAMU: {code}
          </p>
          <p className="mt-1 text-[11px] opacity-65">
            Tunjukkan kartu ini kepada penerima tamu saat hadir di lokasi acara.
          </p>
        </div>
      ) : null}
    </div>
  );
}

export function DressCodeAndStreamSection({
  dressCode,
  liveStreamUrl,
  palette,
}: {
  dressCode: string | null;
  liveStreamUrl: string | null;
  palette: ColorPaletteOption;
}) {
  if (!dressCode && !liveStreamUrl) return null;

  return (
    <div className="mx-auto mt-8 grid max-w-2xl gap-4 sm:grid-cols-2">
      {dressCode ? (
        <div
          style={{
            backgroundColor: palette.card,
            borderColor: palette.border,
            color: palette.text,
          }}
          className="rounded-2xl border p-5 text-center"
        >
          <Shirt
            className="mx-auto h-5 w-5"
            style={{ color: palette.accent }}
          />
          <p className="mt-2 text-xs font-semibold uppercase tracking-widest opacity-70">
            Dresscode Tamu
          </p>
          <p className="mt-1.5 text-sm font-medium">{dressCode}</p>
        </div>
      ) : null}

      {liveStreamUrl ? (
        <div
          style={{
            backgroundColor: palette.card,
            borderColor: palette.border,
            color: palette.text,
          }}
          className="flex flex-col items-center justify-between rounded-2xl border p-5 text-center"
        >
          <div>
            <Video
              className="mx-auto h-5 w-5"
              style={{ color: palette.accent }}
            />
            <p className="mt-2 text-xs font-semibold uppercase tracking-widest opacity-70">
              Siaran Langsung (Live)
            </p>
            <p className="mt-1 text-xs opacity-75">
              Saksikan momen pernikahan secara daring
            </p>
          </div>
          <a
            href={liveStreamUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              backgroundColor: palette.primary,
              color: palette.primaryFg,
            }}
            className="mt-3 inline-flex h-9 items-center justify-center rounded-full px-5 text-xs font-medium transition-opacity hover:opacity-90"
          >
            Tonton Live Streaming
          </a>
        </div>
      ) : null}
    </div>
  );
}
