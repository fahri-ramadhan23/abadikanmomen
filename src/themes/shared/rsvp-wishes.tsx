"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import {
  submitPublicRsvpAction,
  submitPublicWishAction,
} from "@/server/actions/public-invitation";
import type { ThemeStyleTokens } from "@/themes/types";
import { cn, formatIndonesianDate } from "@/lib/utils";

interface WishEntry {
  id: string;
  name: string;
  message: string;
  createdAt: string;
}

export function RsvpAndWishesSection({
  invitationId,
  defaultGuestName,
  initialWishes,
  isDemo = false,
  tokens,
}: {
  invitationId: string;
  defaultGuestName: string;
  initialWishes: WishEntry[];
  isDemo?: boolean;
  tokens: ThemeStyleTokens;
}) {
  const prefilledName =
    defaultGuestName && defaultGuestName !== "Tamu Undangan"
      ? defaultGuestName
      : "";

  // RSVP State
  const [rsvpName, setRsvpName] = React.useState(prefilledName);
  const [rsvpStatus, setRsvpStatus] = React.useState<"HADIR" | "TIDAK_HADIR">(
    "HADIR"
  );
  const [guestCount, setGuestCount] = React.useState(1);
  const [rsvpLoading, setRsvpLoading] = React.useState(false);
  const [rsvpNotice, setRsvpNotice] = React.useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Wishes State
  const [wishes, setWishes] = React.useState<WishEntry[]>(initialWishes);
  const [wishName, setWishName] = React.useState(prefilledName);
  const [wishMessage, setWishMessage] = React.useState("");
  const [wishLoading, setWishLoading] = React.useState(false);
  const [wishError, setWishError] = React.useState<string | null>(null);

  async function handleRsvpSubmit(e: React.FormEvent) {
    e.preventDefault();
    setRsvpNotice(null);

    if (rsvpName.trim().length < 2) {
      setRsvpNotice({
        type: "err",
        text: "Mohon tuliskan nama lengkap Anda terlebih dahulu.",
      });
      return;
    }

    if (isDemo) {
      setRsvpNotice({
        type: "ok",
        text: "Terima kasih! Pada undangan aktif, konfirmasi Anda langsung tercatat di dasbor mempelai.",
      });
      return;
    }

    setRsvpLoading(true);
    const res = await submitPublicRsvpAction({
      invitationId,
      guestName: rsvpName,
      status: rsvpStatus,
      guestCount,
    });
    setRsvpLoading(false);

    if (!res.ok) {
      setRsvpNotice({
        type: "err",
        text: res.error ?? "Gagal mengirim konfirmasi kehadiran.",
      });
      return;
    }

    setRsvpNotice({
      type: "ok",
      text: "Terima kasih atas konfirmasi kehadiran yang telah Anda kirimkan.",
    });
  }

  async function handleWishSubmit(e: React.FormEvent) {
    e.preventDefault();
    setWishError(null);

    if (wishName.trim().length < 2 || wishMessage.trim().length < 4) {
      setWishError("Mohon lengkapi nama dan isi ucapan doa Anda.");
      return;
    }

    if (isDemo) {
      setWishes((prev) => [
        {
          id: `demo-${Date.now()}`,
          name: wishName.trim(),
          message: wishMessage.trim(),
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setWishMessage("");
      return;
    }

    setWishLoading(true);
    const res = await submitPublicWishAction({
      invitationId,
      name: wishName,
      message: wishMessage,
    });
    setWishLoading(false);

    if (!res.ok || !res.wish) {
      setWishError(res.error ?? "Gagal mengirim ucapan.");
      return;
    }

    setWishes((prev) => [res.wish, ...prev]);
    setWishMessage("");
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-8 lg:grid-cols-2">
      {/* Form RSVP */}
      <div className={cn("p-6 sm:p-8", tokens.cardClass)}>
        <h3 className="font-heading text-3xl font-semibold">
          Konfirmasi Kehadiran
        </h3>
        <p className="mt-1 text-sm opacity-75">
          Mohon kesediaannya menginformasikan rencana kehadiran Anda.
        </p>

        <form onSubmit={handleRsvpSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="rsvp-guest-name"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider opacity-80"
            >
              Nama Lengkap
            </label>
            <input
              id="rsvp-guest-name"
              type="text"
              required
              value={rsvpName}
              onChange={(e) => setRsvpName(e.target.value)}
              placeholder="Tuliskan nama Anda"
              className={cn("h-11 w-full px-3.5 text-sm", tokens.inputClass)}
            />
          </div>

          <div>
            <label
              htmlFor="rsvp-status"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider opacity-80"
            >
              Rencana Kehadiran
            </label>
            <select
              id="rsvp-status"
              value={rsvpStatus}
              onChange={(e) =>
                setRsvpStatus(
                  e.target.value === "TIDAK_HADIR" ? "TIDAK_HADIR" : "HADIR"
                )
              }
              className={cn("h-11 w-full px-3.5 text-sm", tokens.inputClass)}
            >
              <option value="HADIR">InsyaAllah / Berencana Hadir</option>
              <option value="TIDAK_HADIR">Maaf, Berhalangan Hadir</option>
            </select>
          </div>

          {rsvpStatus === "HADIR" ? (
            <div>
              <label
                htmlFor="rsvp-count"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider opacity-80"
              >
                Jumlah Tamu
              </label>
              <select
                id="rsvp-count"
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                className={cn("h-11 w-full px-3.5 text-sm", tokens.inputClass)}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} Orang
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          {rsvpNotice ? (
            <p
              role="status"
              className={cn(
                "rounded-xl px-3.5 py-2.5 text-xs",
                rsvpNotice.type === "ok"
                  ? "bg-deep-green/10 text-deep-green"
                  : "bg-red-50 text-red-800"
              )}
            >
              {rsvpNotice.text}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={rsvpLoading}
            className={cn(
              "inline-flex h-11 w-full items-center justify-center gap-2 px-5 text-sm font-medium transition-opacity disabled:opacity-60",
              tokens.buttonClass
            )}
          >
            {rsvpLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : null}
            Kirim Konfirmasi
          </button>
        </form>
      </div>

      {/* Buku Ucapan */}
      <div className={cn("flex flex-col p-6 sm:p-8", tokens.cardClass)}>
        <h3 className="font-heading text-3xl font-semibold">
          Untaian Doa &amp; Ucapan
        </h3>
        <p className="mt-1 text-sm opacity-75">
          Kirimkan doa hangat untuk mengiringi langkah awal keluarga kami.
        </p>

        <form onSubmit={handleWishSubmit} className="mt-6 space-y-3.5">
          <div>
            <label
              htmlFor="wish-name"
              className="mb-1 block text-xs font-medium uppercase tracking-wider opacity-80"
            >
              Nama Pengirim
            </label>
            <input
              id="wish-name"
              type="text"
              required
              value={wishName}
              onChange={(e) => setWishName(e.target.value)}
              placeholder="Nama Anda"
              className={cn("h-11 w-full px-3.5 text-sm", tokens.inputClass)}
            />
          </div>

          <div>
            <label
              htmlFor="wish-message"
              className="mb-1 block text-xs font-medium uppercase tracking-wider opacity-80"
            >
              Doa &amp; Ucapan
            </label>
            <textarea
              id="wish-message"
              rows={3}
              required
              value={wishMessage}
              onChange={(e) => setWishMessage(e.target.value)}
              placeholder="Tuliskan doa terbaik bagi kedua mempelai..."
              className={cn("w-full p-3.5 text-sm", tokens.inputClass)}
            />
          </div>

          {wishError ? (
            <p role="alert" className="text-xs text-red-700">
              {wishError}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={wishLoading}
            className={cn(
              "inline-flex h-11 w-full items-center justify-center gap-2 px-5 text-sm font-medium transition-opacity disabled:opacity-60",
              tokens.buttonClass
            )}
          >
            {wishLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Kirim Ucapan
          </button>
        </form>

        <div className="mt-6 max-h-64 space-y-3 overflow-y-auto border-t border-current/10 pt-4 pr-1">
          {wishes.length === 0 ? (
            <p className="py-4 text-center text-xs opacity-60">
              Jadilah yang pertama menuliskan doa dan ucapan.
            </p>
          ) : (
            wishes.map((w) => (
              <div
                key={w.id}
                className="rounded-xl border border-current/10 bg-white/50 p-3.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-heading text-lg font-semibold">{w.name}</p>
                  <span className="text-[11px] opacity-55">
                    {formatIndonesianDate(w.createdAt, false)}
                  </span>
                </div>
                <p className="mt-1 whitespace-pre-line text-xs leading-relaxed opacity-85">
                  {w.message}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
