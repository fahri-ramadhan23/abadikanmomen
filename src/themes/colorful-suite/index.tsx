"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import type { ThemeComponentProps, ThemeStyleTokens } from "@/themes/types";
import { resolveColorPalette } from "@/lib/palettes";
import { Reveal } from "@/themes/shared/reveal";
import { CountdownTimer } from "@/themes/shared/countdown-timer";
import {
  AudioAndWatermarkOverlay,
  useInvitationAudio,
} from "@/themes/shared/audio-toggle";
import { GalleryWithLightbox } from "@/themes/shared/gallery-lightbox";
import { GiftCards } from "@/themes/shared/gift-cards";
import { RsvpAndWishesSection } from "@/themes/shared/rsvp-wishes";
import { WeddingGamesSection } from "@/themes/shared/wedding-games";
import {
  AddToCalendarLink,
  DressCodeAndStreamSection,
  GuestCheckInPass,
  SacredQuoteSection,
} from "@/themes/shared/event-extras";
import { formatIndonesianDate } from "@/lib/utils";
import { SITE_NAME } from "@/lib/constants";

export type ColorfulVariant =
  | "arch-floral"
  | "coastal-card"
  | "sunset-arch"
  | "keraton-ornate"
  | "mihrab-arch"
  | "ballroom-dark"
  | "pastel-pill";

function VariantHeaderOrnament({
  variant,
  accent,
}: {
  variant: ColorfulVariant;
  accent: string;
}) {
  if (variant === "keraton-ornate") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 120 42"
        className="mx-auto mb-3 h-9 w-24"
        fill="none"
      >
        <path
          d="M60 4 L92 36 Q60 42 28 36 Z"
          stroke={accent}
          strokeWidth="1.5"
          fill={accent}
          fillOpacity="0.12"
        />
        <circle cx="60" cy="24" r="4" fill={accent} />
      </svg>
    );
  }
  if (variant === "mihrab-arch") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 120 36"
        className="mx-auto mb-3 h-8 w-24"
        fill="none"
      >
        <path
          d="M24 32 C24 18 48 8 60 4 C72 8 96 18 96 32"
          stroke={accent}
          strokeWidth="1.5"
        />
        <circle cx="60" cy="18" r="3.5" fill={accent} />
      </svg>
    );
  }
  if (variant === "ballroom-dark") {
    return (
      <div
        aria-hidden="true"
        className="mx-auto mb-3 flex items-center justify-center gap-2.5"
      >
        <span className="h-px w-10" style={{ backgroundColor: accent }} />
        <span
          className="h-2.5 w-2.5 rotate-45 border"
          style={{ borderColor: accent }}
        />
        <span className="h-px w-10" style={{ backgroundColor: accent }} />
      </div>
    );
  }
  return null;
}

export function ColorfulSuiteTheme({
  invitation,
  guestName,
  isPreviewWatermark,
  isDemo,
  variant,
}: ThemeComponentProps & { variant: ColorfulVariant }) {
  const palette = resolveColorPalette(
    invitation.colorPalette,
    invitation.themeSlug
  );

  const { audioRef, isOpened, isMuted, openInvitation, toggleMute } =
    useInvitationAudio(invitation.musicUrl);

  const coupleShort =
    invitation.groomNick && invitation.brideNick
      ? `${invitation.groomNick} & ${invitation.brideNick}`
      : `${invitation.groomName} & ${invitation.brideName}`;

  const initials = `${invitation.groomNick?.[0] ?? "A"} & ${invitation.brideNick?.[0] ?? "N"}`;
  const primaryEvent = invitation.events[0];

  const tokens: ThemeStyleTokens = {
    cardClass:
      "rounded-3xl border border-[var(--p-border)] bg-[var(--p-card)] text-[var(--p-text)] shadow-sm",
    accentTextClass: "font-semibold",
    buttonClass:
      "rounded-full bg-[var(--p-primary)] text-[var(--p-primary-fg)] hover:opacity-90",
    outlineButtonClass:
      "rounded-full border border-[var(--p-border)] text-[var(--p-text)] hover:bg-[var(--p-surface)]",
    inputClass:
      "rounded-2xl border border-[var(--p-border)] bg-[var(--p-bg)] text-[var(--p-text)] focus:outline-none",
    badgeClass:
      "rounded-full border border-[var(--p-border)] bg-[var(--p-surface)] text-[var(--p-text)]",
  };

  const cssVars = {
    "--p-bg": palette.bg,
    "--p-surface": palette.surface,
    "--p-card": palette.card,
    "--p-text": palette.text,
    "--p-muted": palette.muted,
    "--p-accent": palette.accent,
    "--p-primary": palette.primary,
    "--p-primary-fg": palette.primaryFg,
    "--p-border": palette.border,
  } as React.CSSProperties;

  const coverFrameClass =
    variant === "arch-floral" || variant === "mihrab-arch"
      ? "rounded-t-[10rem] rounded-b-3xl"
      : variant === "pastel-pill"
        ? "rounded-[3rem]"
        : variant === "sunset-arch"
          ? "rounded-[2.5rem]"
          : "rounded-3xl";

  const portraitFrameClass =
    variant === "coastal-card" || variant === "ballroom-dark"
      ? "rounded-3xl"
      : variant === "pastel-pill"
        ? "rounded-[2.5rem]"
        : "rounded-t-full rounded-b-3xl";

  return (
    <div
      style={{
        ...cssVars,
        backgroundColor: palette.bg,
        color: palette.text,
      }}
      className="relative min-h-screen overflow-x-hidden transition-colors duration-300"
    >
      {/* Decorative soft ambient color orbs */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: palette.surface }}
        className="pointer-events-none fixed -right-24 -top-24 h-80 w-80 rounded-full opacity-75 blur-3xl"
      />
      <div
        aria-hidden="true"
        style={{ backgroundColor: palette.surface }}
        className="pointer-events-none fixed -bottom-24 -left-24 h-80 w-80 rounded-full opacity-75 blur-3xl"
      />

      <AudioAndWatermarkOverlay
        musicUrl={invitation.musicUrl}
        audioRef={audioRef}
        isOpened={isOpened}
        isMuted={isMuted}
        onToggleMute={toggleMute}
        isPreviewWatermark={isPreviewWatermark}
      />

      {/* Cover Overlay */}
      {!isOpened ? (
        <section
          aria-label="Sampul undangan"
          style={{ backgroundColor: palette.bg }}
          className="fixed inset-0 z-30 flex items-center justify-center p-4 sm:p-8"
        >
          <div
            style={{
              backgroundColor: palette.card,
              borderColor: palette.border,
            }}
            className={`relative flex h-full max-h-[760px] w-full max-w-lg flex-col items-center justify-between border-2 px-6 py-12 text-center shadow-soft sm:px-12 ${coverFrameClass}`}
          >
            <span
              style={{
                backgroundColor: palette.surface,
                color: palette.accent,
              }}
              className="rounded-full px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.26em]"
            >
              Undangan Pernikahan
            </span>

            <div>
              <VariantHeaderOrnament variant={variant} accent={palette.accent} />
              <div
                style={{
                  backgroundColor: palette.surface,
                  borderColor: palette.border,
                  color: palette.accent,
                }}
                className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full border font-heading text-3xl font-semibold"
              >
                {initials}
              </div>
              <h1 className="font-heading text-4xl font-semibold sm:text-6xl">
                {coupleShort}
              </h1>
              <div
                style={{ backgroundColor: palette.accent }}
                className="mx-auto my-4 h-0.5 w-16 opacity-50"
              />
              {primaryEvent ? (
                <p style={{ color: palette.muted }} className="text-sm">
                  {formatIndonesianDate(primaryEvent.date)}
                </p>
              ) : null}
            </div>

            <div className="w-full max-w-xs space-y-4">
              <div
                style={{
                  backgroundColor: palette.surface,
                  borderColor: palette.border,
                }}
                className="rounded-2xl border px-5 py-4"
              >
                <p style={{ color: palette.muted }} className="text-xs">
                  Kepada Yth. Bapak/Ibu/Saudara/i
                </p>
                <p className="mt-1 font-heading text-2xl font-semibold">
                  {guestName}
                </p>
              </div>

              <button
                type="button"
                onClick={openInvitation}
                style={{
                  backgroundColor: palette.primary,
                  color: palette.primaryFg,
                }}
                className="inline-flex h-12 w-full items-center justify-center rounded-full px-8 text-xs font-medium uppercase tracking-[0.2em] shadow-sm transition-opacity hover:opacity-90"
              >
                Buka Undangan
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-4xl space-y-12 px-4 py-14 sm:px-6 sm:py-20">
        {/* Intro & Couple */}
        <Reveal
          className="rounded-3xl border p-6 text-center shadow-sm sm:p-12"
        >
          <div
            style={{
              backgroundColor: palette.card,
              borderColor: palette.border,
            }}
            className="-m-6 rounded-3xl border p-6 sm:-m-12 sm:p-12"
          >
            <p
              style={{ color: palette.accent }}
              className="font-heading text-2xl font-semibold sm:text-3xl"
            >
              {invitation.salutationGreeting}
            </p>
            <div
              style={{ backgroundColor: palette.accent }}
              className="mx-auto my-4 h-0.5 w-14 opacity-45"
            />
            <p
              style={{ color: palette.muted }}
              className="mx-auto max-w-2xl text-sm leading-relaxed sm:text-base"
            >
              {invitation.openingText}
            </p>

            <SacredQuoteSection
              salutation={invitation.salutation}
              palette={palette}
            />

            <div className="mt-12 grid gap-10 md:grid-cols-2">
              <div>
                <div
                  style={{
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                  }}
                  className={`relative mx-auto aspect-[4/5] w-52 overflow-hidden border-2 ${portraitFrameClass}`}
                >
                  <Image
                    src={invitation.groomPhoto || "/images/demo/groom.svg"}
                    alt={invitation.groomName}
                    fill
                    sizes="220px"
                    className="object-cover"
                  />
                </div>
                <h2 className="mt-4 font-heading text-3xl font-semibold">
                  {invitation.groomName}
                </h2>
                <p style={{ color: palette.muted }} className="mt-1 text-sm">
                  {invitation.groomParents}
                </p>
                {invitation.groomBio ? (
                  <p
                    style={{ color: palette.accent }}
                    className="mx-auto mt-1.5 max-w-xs text-xs"
                  >
                    {invitation.groomBio}
                  </p>
                ) : null}
              </div>

              <div>
                <div
                  style={{
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                  }}
                  className={`relative mx-auto aspect-[4/5] w-52 overflow-hidden border-2 ${portraitFrameClass}`}
                >
                  <Image
                    src={invitation.bridePhoto || "/images/demo/bride.svg"}
                    alt={invitation.brideName}
                    fill
                    sizes="220px"
                    className="object-cover"
                  />
                </div>
                <h2 className="mt-4 font-heading text-3xl font-semibold">
                  {invitation.brideName}
                </h2>
                <p style={{ color: palette.muted }} className="mt-1 text-sm">
                  {invitation.brideParents}
                </p>
                {invitation.brideBio ? (
                  <p
                    style={{ color: palette.accent }}
                    className="mx-auto mt-1.5 max-w-xs text-xs"
                  >
                    {invitation.brideBio}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </Reveal>

        {/* Countdown & Events */}
        <Reveal>
          <div
            style={{
              backgroundColor: palette.card,
              borderColor: palette.border,
            }}
            className="rounded-3xl border p-6 text-center shadow-sm sm:p-12"
          >
            <p
              style={{ color: palette.accent }}
              className="text-xs font-semibold uppercase tracking-[0.25em]"
            >
              Menuju Hari Bahagia
            </p>
            <h2 className="mt-2 font-heading text-3xl font-semibold sm:text-4xl">
              Rangkaian Waktu &amp; Lokasi
            </h2>

            {primaryEvent ? (
              <div className="my-8">
                <CountdownTimer
                  targetDateIso={primaryEvent.date}
                  boxClassName="border-[var(--p-border)] bg-[var(--p-surface)]"
                  numberClassName="text-[var(--p-text)]"
                  labelClassName="text-[var(--p-accent)]"
                />
              </div>
            ) : null}

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {invitation.events.map((ev) => (
                <div
                  key={ev.id}
                  style={{
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                  }}
                  className="flex flex-col justify-between rounded-2xl border p-6"
                >
                  <div>
                    <span
                      style={{
                        backgroundColor: palette.surface,
                        color: palette.primary,
                      }}
                      className="inline-block rounded-full px-3.5 py-1 text-xs font-semibold"
                    >
                      {ev.type === "AKAD"
                        ? "Akad / Pemberkatan"
                        : "Resepsi Pernikahan"}
                    </span>
                    <p className="mt-4 font-heading text-2xl font-semibold">
                      {formatIndonesianDate(ev.date)}
                    </p>
                    <p
                      style={{ color: palette.accent }}
                      className="mt-1 text-sm font-medium"
                    >
                      {ev.startTime}
                      {ev.endTime ? ` – ${ev.endTime}` : ""}
                    </p>
                    <p className="mt-4 font-heading text-xl font-semibold">
                      {ev.venueName}
                    </p>
                    <p
                      style={{ color: palette.muted }}
                      className="mt-1 text-xs leading-relaxed"
                    >
                      {ev.address}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                    {ev.mapsUrl ? (
                      <a
                        href={ev.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          backgroundColor: palette.primary,
                          color: palette.primaryFg,
                        }}
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-4 text-xs font-medium"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        Google Maps
                      </a>
                    ) : null}
                    <AddToCalendarLink
                      title={`Pernikahan ${coupleShort} (${ev.type})`}
                      dateIso={ev.date}
                      venueName={ev.venueName}
                      address={ev.address}
                      palette={palette}
                    />
                  </div>
                </div>
              ))}
            </div>

            <DressCodeAndStreamSection
              dressCode={invitation.dressCode}
              liveStreamUrl={invitation.liveStreamUrl}
              palette={palette}
            />

            <GuestCheckInPass
              slug={invitation.slug}
              guestName={guestName}
              coupleShort={coupleShort}
              eventDateLabel={
                primaryEvent ? formatIndonesianDate(primaryEvent.date) : undefined
              }
              palette={palette}
            />
          </div>
        </Reveal>

        {/* Gallery */}
        {invitation.gallery.length > 0 ? (
          <Reveal>
            <div
              style={{
                backgroundColor: palette.card,
                borderColor: palette.border,
              }}
              className="rounded-3xl border p-6 shadow-sm sm:p-10"
            >
              <div className="mb-8 text-center">
                <p
                  style={{ color: palette.accent }}
                  className="text-xs font-semibold uppercase tracking-[0.25em]"
                >
                  Potret Kebahagiaan
                </p>
                <h2 className="mt-1 font-heading text-3xl font-semibold sm:text-4xl">
                  Galeri Foto
                </h2>
              </div>
              <GalleryWithLightbox
                photos={invitation.gallery}
                frameClassName="rounded-2xl border border-[var(--p-border)] bg-[var(--p-surface)]"
              />
            </div>
          </Reveal>
        ) : null}

        {/* Love Story */}
        {invitation.loveStories.length > 0 ? (
          <Reveal>
            <div
              style={{
                backgroundColor: palette.card,
                borderColor: palette.border,
              }}
              className="rounded-3xl border p-6 shadow-sm sm:p-10"
            >
              <div className="mb-8 text-center">
                <p
                  style={{ color: palette.accent }}
                  className="text-xs font-semibold uppercase tracking-[0.25em]"
                >
                  Kisah Kami
                </p>
                <h2 className="mt-1 font-heading text-3xl font-semibold sm:text-4xl">
                  Perjalanan Cinta
                </h2>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {invitation.loveStories.map((story) => (
                  <div
                    key={story.id}
                    style={{
                      backgroundColor: palette.bg,
                      borderColor: palette.border,
                    }}
                    className="rounded-2xl border p-5"
                  >
                    <p
                      style={{ color: palette.accent }}
                      className="text-xs font-semibold"
                    >
                      {story.date}
                    </p>
                    <h3 className="mt-1 font-heading text-2xl font-semibold">
                      {story.title}
                    </h3>
                    <p
                      style={{ color: palette.muted }}
                      className="mt-2 text-sm leading-relaxed"
                    >
                      {story.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        ) : null}

        {/* Interactive Mini-Games & Quiz Leaderboard */}
        {invitation.enableGame ? (
          <Reveal>
            <WeddingGamesSection
              invitationId={invitation.id}
              coupleShort={coupleShort}
              defaultGuestName={guestName}
              questions={invitation.quizQuestions}
              initialScores={invitation.gameScores}
              palette={palette}
              isDemo={isDemo}
            />
          </Reveal>
        ) : null}

        {/* Digital Gift */}
        {invitation.giftAccounts.length > 0 ? (
          <Reveal>
            <div className="mb-6 text-center">
              <p
                style={{ color: palette.accent }}
                className="text-xs font-semibold uppercase tracking-[0.25em]"
              >
                Tanda Kasih
              </p>
              <h2 className="mt-1 font-heading text-3xl font-semibold sm:text-4xl">
                Amplop Digital
              </h2>
            </div>
            <GiftCards accounts={invitation.giftAccounts} tokens={tokens} />
          </Reveal>
        ) : null}

        {/* RSVP & Wishes */}
        <Reveal>
          <RsvpAndWishesSection
            invitationId={invitation.id}
            defaultGuestName={guestName}
            initialWishes={invitation.wishes}
            isDemo={isDemo}
            tokens={tokens}
          />
        </Reveal>

        {/* Closing */}
        <Reveal>
          <div
            style={{
              backgroundColor: palette.card,
              borderColor: palette.border,
            }}
            className="rounded-3xl border px-6 py-12 text-center shadow-sm sm:px-12"
          >
            <p
              style={{ color: palette.muted }}
              className="mx-auto max-w-xl text-sm leading-relaxed sm:text-base"
            >
              {invitation.closingText}
            </p>
            <div
              style={{ backgroundColor: palette.accent }}
              className="mx-auto my-5 h-0.5 w-14 opacity-45"
            />
            <p className="font-heading text-4xl font-semibold">{coupleShort}</p>
            {!invitation.removeWatermark ? (
              <p style={{ color: palette.muted }} className="mt-8 text-xs">
                Dirangkai dengan{" "}
                <Link href="/" className="underline">
                  {SITE_NAME}
                </Link>
              </p>
            ) : null}
          </div>
        </Reveal>
      </main>
    </div>
  );
}
