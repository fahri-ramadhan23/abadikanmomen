"use client";

import { CalendarPlus, Shirt, Video } from "lucide-react";
import type { ColorPaletteOption } from "@/lib/palettes";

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
