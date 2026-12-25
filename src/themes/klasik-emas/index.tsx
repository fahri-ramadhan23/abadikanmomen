"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import type { ThemeComponentProps, ThemeStyleTokens } from "@/themes/types";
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
import { resolveColorPalette } from "@/lib/palettes";
import { formatIndonesianDate } from "@/lib/utils";
import { SITE_NAME } from "@/lib/constants";

const TOKENS: ThemeStyleTokens = {
  cardClass:
    "rounded-2xl border border-gold/35 bg-white/85 text-charcoal shadow-card",
  accentTextClass: "text-gold",
  buttonClass:
    "rounded-full bg-deep-green text-ivory hover:bg-deep-green/90",
  outlineButtonClass:
    "rounded-full border border-gold/50 text-charcoal hover:bg-sand/70",
  inputClass:
    "rounded-xl border border-gold/35 bg-ivory/70 text-charcoal focus:border-gold focus:outline-none",
  badgeClass:
    "rounded-full border border-gold/40 bg-sand/70 text-charcoal",
};

function GoldOrnament() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto my-4 flex items-center justify-center gap-3"
    >
      <span className="h-px w-14 bg-gold/55" />
      <span className="h-2 w-2 rotate-45 border border-gold bg-ivory" />
      <span className="h-px w-14 bg-gold/55" />
    </div>
  );
}

export function KlasikEmasTheme({
  invitation,
  guestName,
  isPreviewWatermark,
  isDemo,
}: ThemeComponentProps) {
  const palette = resolveColorPalette(
    invitation.colorPalette,
    invitation.themeSlug
  );
  const hasCustomPalette =
    Boolean(invitation.colorPalette) &&
    invitation.colorPalette !== "default" &&
    invitation.colorPalette !== "klasik-emas";

  const { audioRef, isOpened, isMuted, openInvitation, toggleMute } =
    useInvitationAudio(invitation.musicUrl);

  const coupleShort =
    invitation.groomNick && invitation.brideNick
      ? `${invitation.groomNick} & ${invitation.brideNick}`
      : `${invitation.groomName} & ${invitation.brideName}`;

  const initials = `${invitation.groomNick?.[0] ?? "A"} & ${invitation.brideNick?.[0] ?? "N"}`;
  const primaryEvent = invitation.events[0];

  return (
    <div
      style={
        hasCustomPalette
          ? { backgroundColor: palette.bg, color: palette.text }
          : undefined
      }
      className="min-h-screen bg-ivory text-charcoal transition-colors duration-300"
    >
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
          className="fixed inset-0 z-30 flex items-center justify-center bg-ivory p-4 sm:p-8"
        >
          <div className="relative flex h-full max-h-[760px] w-full max-w-xl flex-col items-center justify-between rounded-3xl border border-gold/55 bg-ivory px-6 py-12 text-center shadow-soft sm:px-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-2xl border border-gold/25"
            />
            <p className="text-xs uppercase tracking-[0.3em] text-gold">
              Undangan Pernikahan
            </p>

            <div>
              <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-gold/55 bg-sand/65 font-heading text-3xl text-charcoal">
                {initials}
              </div>
              <h1 className="font-heading text-4xl font-semibold text-charcoal sm:text-6xl">
                {coupleShort}
              </h1>
              <GoldOrnament />
              {primaryEvent ? (
                <p className="text-sm text-charcoal/75">
                  {formatIndonesianDate(primaryEvent.date)}
                </p>
              ) : null}
            </div>

            <div className="w-full max-w-xs space-y-5">
              <div className="rounded-2xl border border-gold/30 bg-sand/45 px-5 py-4">
                <p className="text-xs text-charcoal/65">
                  Kepada Yth. Bapak/Ibu/Saudara/i
                </p>
                <p className="mt-1 font-heading text-2xl font-semibold text-charcoal">
                  {guestName}
                </p>
              </div>

              <button
                type="button"
                onClick={openInvitation}
                className="inline-flex h-12 w-full items-center justify-center rounded-full bg-deep-green px-8 text-xs font-medium uppercase tracking-[0.2em] text-ivory shadow-sm transition-colors hover:bg-deep-green/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                Buka Undangan
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="rounded-3xl border border-gold/35 bg-ivory p-6 shadow-soft sm:p-12">
          {/* Opening Salutation */}
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="font-heading text-2xl font-semibold text-gold sm:text-3xl">
              {invitation.salutationGreeting}
            </p>
            <GoldOrnament />
            <p className="text-sm leading-relaxed text-charcoal/80 sm:text-base">
              {invitation.openingText}
            </p>
            <SacredQuoteSection
              salutation={invitation.salutation}
              palette={palette}
            />
          </Reveal>

          {/* Couple Profiles */}
          <Reveal className="mt-16 grid items-start gap-10 md:grid-cols-2">
            <div className="text-center">
              <div className="relative mx-auto aspect-[4/5] w-52 overflow-hidden rounded-2xl border border-gold/45 bg-sand">
                <Image
                  src={invitation.groomPhoto || "/images/demo/groom.svg"}
                  alt={invitation.groomName}
                  fill
                  sizes="220px"
                  className="object-cover"
                />
              </div>
              <h2 className="mt-5 font-heading text-3xl font-semibold text-charcoal">
                {invitation.groomName || "Mempelai Pria"}
              </h2>
              {invitation.groomParents ? (
                <p className="mt-1.5 text-sm text-charcoal/75">
                  {invitation.groomParents}
                </p>
              ) : null}
              {invitation.groomBio ? (
                <p className="mx-auto mt-2 max-w-xs text-xs italic text-charcoal/65">
                  {invitation.groomBio}
                </p>
              ) : null}
            </div>

            <div className="text-center">
              <div className="relative mx-auto aspect-[4/5] w-52 overflow-hidden rounded-2xl border border-gold/45 bg-sand">
                <Image
                  src={invitation.bridePhoto || "/images/demo/bride.svg"}
                  alt={invitation.brideName}
                  fill
                  sizes="220px"
                  className="object-cover"
                />
              </div>
              <h2 className="mt-5 font-heading text-3xl font-semibold text-charcoal">
                {invitation.brideName || "Mempelai Wanita"}
              </h2>
              {invitation.brideParents ? (
                <p className="mt-1.5 text-sm text-charcoal/75">
                  {invitation.brideParents}
                </p>
              ) : null}
              {invitation.brideBio ? (
                <p className="mx-auto mt-2 max-w-xs text-xs italic text-charcoal/65">
                  {invitation.brideBio}
                </p>
              ) : null}
            </div>
          </Reveal>

          {/* Countdown */}
          {primaryEvent ? (
            <Reveal className="mt-16 rounded-2xl border border-gold/30 bg-sand/40 px-4 py-10 text-center sm:px-8">
              <p className="text-xs uppercase tracking-[0.25em] text-gold">
                Menuju Hari Bahagia
              </p>
              <h2 className="mt-2 font-heading text-3xl font-semibold text-charcoal">
                {formatIndonesianDate(primaryEvent.date)}
              </h2>
              <div className="mt-6">
                <CountdownTimer
                  targetDateIso={primaryEvent.date}
                  boxClassName="border-gold/35 bg-ivory"
                  numberClassName="text-charcoal"
                  labelClassName="text-gold"
                />
              </div>
            </Reveal>
          ) : null}

          {/* Events & Maps */}
          {invitation.events.length > 0 ? (
            <Reveal className="mt-16">
              <div className="text-center">
                <p className="text-xs uppercase tracking-[0.25em] text-gold">
                  Waktu &amp; Tempat
                </p>
                <h2 className="mt-2 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
                  Rangkaian Acara
                </h2>
                <GoldOrnament />
              </div>

              <div className="mt-8 grid gap-6 md:grid-cols-2">
                {invitation.events.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-col justify-between rounded-2xl border border-gold/35 bg-white/85 p-6 text-center"
                  >
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
                        {ev.type === "AKAD"
                          ? "Akad / Pemberkatan"
                          : "Resepsi Pernikahan"}
                      </p>
                      <p className="mt-3 font-heading text-2xl font-semibold text-charcoal">
                        {formatIndonesianDate(ev.date)}
                      </p>
                      <p className="mt-1 text-sm text-charcoal/75">
                        Pukul {ev.startTime}
                        {ev.endTime ? ` – ${ev.endTime}` : ""}
                      </p>
                      <div className="mx-auto my-4 h-px w-16 bg-gold/35" />
                      <p className="font-heading text-xl font-semibold text-charcoal">
                        {ev.venueName || "Lokasi Acara"}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-charcoal/70">
                        {ev.address}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                      {ev.mapsUrl ? (
                        <a
                          href={ev.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-gold/50 px-4 text-xs font-medium text-charcoal transition-colors hover:bg-sand/70"
                        >
                          <MapPin className="h-3.5 w-3.5 text-gold" />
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
            </Reveal>
          ) : null}

          {/* Gallery */}
          {invitation.gallery.length > 0 ? (
            <Reveal className="mt-16">
              <div className="mb-8 text-center">
                <p className="text-xs uppercase tracking-[0.25em] text-gold">
                  Potret Kebersamaan
                </p>
                <h2 className="mt-2 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
                  Galeri Momen
                </h2>
                <GoldOrnament />
              </div>
              <GalleryWithLightbox
                photos={invitation.gallery}
                frameClassName="rounded-2xl border border-gold/30 bg-sand/40"
              />
            </Reveal>
          ) : null}

          {/* Love Story */}
          {invitation.loveStories.length > 0 ? (
            <Reveal className="mt-16">
              <div className="mb-8 text-center">
                <p className="text-xs uppercase tracking-[0.25em] text-gold">
                  Jejak Langkah
                </p>
                <h2 className="mt-2 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
                  Kisah Perjalanan Kami
                </h2>
                <GoldOrnament />
              </div>
              <div className="mx-auto max-w-2xl space-y-5 border-l border-gold/45 pl-6">
                {invitation.loveStories.map((story) => (
                  <div key={story.id} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border border-gold bg-ivory"
                    />
                    <p className="text-xs uppercase tracking-wider text-gold">
                      {story.date}
                    </p>
                    <h3 className="font-heading text-2xl font-semibold text-charcoal">
                      {story.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-charcoal/75">
                      {story.body}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>
          ) : null}

          {/* Interactive Mini-Games & Quiz Leaderboard */}
          {invitation.enableGame ? (
            <Reveal className="mt-16">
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
            <Reveal className="mt-16">
              <div className="mb-8 text-center">
                <p className="text-xs uppercase tracking-[0.25em] text-gold">
                  Tanda Kasih
                </p>
                <h2 className="mt-2 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
                  Amplop Digital
                </h2>
                <p className="mx-auto mt-2 max-w-lg text-sm text-charcoal/70">
                  Doa restu Anda merupakan karunia terindah. Namun apabila ingin
                  mengirimkan tanda kasih, dapat melalui rekening berikut.
                </p>
              </div>
              <GiftCards accounts={invitation.giftAccounts} tokens={TOKENS} />
            </Reveal>
          ) : null}

          {/* RSVP & Wishes */}
          <Reveal className="mt-16">
            <RsvpAndWishesSection
              invitationId={invitation.id}
              defaultGuestName={guestName}
              initialWishes={invitation.wishes}
              isDemo={isDemo}
              tokens={TOKENS}
            />
          </Reveal>

          {/* Closing */}
          <Reveal className="mt-16 border-t border-gold/25 pt-12 text-center">
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-charcoal/80 sm:text-base">
              {invitation.closingText}
            </p>
            <GoldOrnament />
            <p className="text-xs uppercase tracking-[0.24em] text-charcoal/60">
              Kami yang berbahagia
            </p>
            <p className="mt-2 font-heading text-4xl font-semibold text-charcoal">
              {coupleShort}
            </p>

            {!invitation.removeWatermark ? (
              <p className="mt-10 text-xs text-charcoal/50">
                Undangan digital oleh{" "}
                <Link href="/" className="underline hover:text-deep-green">
                  {SITE_NAME}
                </Link>
              </p>
            ) : null}
          </Reveal>
        </div>
      </main>
    </div>
  );
}
