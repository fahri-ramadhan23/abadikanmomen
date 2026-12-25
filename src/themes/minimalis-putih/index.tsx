"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
  cardClass: "rounded-none border border-charcoal/15 bg-white text-charcoal",
  accentTextClass: "text-charcoal",
  buttonClass: "rounded-none bg-charcoal text-white hover:bg-charcoal/90",
  outlineButtonClass:
    "rounded-none border border-charcoal/30 text-charcoal hover:bg-charcoal hover:text-white",
  inputClass:
    "rounded-none border border-charcoal/25 bg-[#FAF9F6] text-charcoal focus:border-charcoal focus:outline-none",
  badgeClass: "border border-charcoal/20 bg-[#F5F4F0] text-charcoal",
};

export function MinimalisPutihTheme({
  invitation,
  guestName,
  isPreviewWatermark,
  isDemo,
}: ThemeComponentProps) {
  const palette = resolveColorPalette(
    invitation.colorPalette,
    invitation.themeSlug
  );
  const coupleShort =
    invitation.groomNick && invitation.brideNick
      ? `${invitation.groomNick} & ${invitation.brideNick}`
      : `${invitation.groomName} & ${invitation.brideName}`;

  const { audioRef, isOpened, isMuted, openInvitation, toggleMute } =
    useInvitationAudio(invitation.musicUrl);

  const primaryEvent = invitation.events[0];

  return (
    <div
      style={{ backgroundColor: palette.bg, color: palette.text }}
      className="min-h-screen transition-colors duration-300"
    >
      <AudioAndWatermarkOverlay
        musicUrl={invitation.musicUrl}
        audioRef={audioRef}
        isOpened={isOpened}
        isMuted={isMuted}
        onToggleMute={toggleMute}
        isPreviewWatermark={isPreviewWatermark}
      />

      {/* Editorial Cover */}
      {!isOpened ? (
        <section
          aria-label="Sampul undangan minimalis"
          className="fixed inset-0 z-30 flex items-center justify-center bg-white p-6 sm:p-12"
        >
          <div className="flex h-full max-h-[760px] w-full max-w-2xl flex-col justify-between border border-charcoal/15 p-8 sm:p-14">
            <div className="flex items-center justify-between border-b border-charcoal/15 pb-4 text-xs uppercase tracking-[0.28em] text-charcoal/60">
              <span>Undangan Pernikahan</span>
              <span>
                {primaryEvent
                  ? new Date(primaryEvent.date).getFullYear()
                  : ""}
              </span>
            </div>

            <div className="my-auto py-8">
              <h1 className="font-heading text-6xl font-normal leading-[0.98] text-charcoal sm:text-8xl">
                {invitation.groomNick || invitation.groomName || "Mempelai"}
                <span className="my-2 block font-heading text-3xl italic text-gold">
                  &amp;
                </span>
                {invitation.brideNick || invitation.brideName || "Pasangan"}
              </h1>
              {primaryEvent ? (
                <p className="mt-6 text-sm tracking-wide text-charcoal/65">
                  {formatIndonesianDate(primaryEvent.date)}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col justify-between gap-6 border-t border-charcoal/15 pt-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-charcoal/50">
                  Kepada Yth.
                </p>
                <p className="mt-1 font-heading text-2xl font-semibold text-charcoal">
                  {guestName}
                </p>
              </div>
              <button
                type="button"
                onClick={openInvitation}
                className="inline-flex h-12 items-center justify-center bg-charcoal px-8 text-xs font-medium uppercase tracking-[0.22em] text-white transition-colors hover:bg-charcoal/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-charcoal"
              >
                Buka Undangan
              </button>
            </div>
          </div>
        </section>
      ) : null}

      <main className="mx-auto max-w-5xl px-5 py-16 sm:px-10 sm:py-24">
        {/* Intro */}
        <Reveal className="border-b border-charcoal/15 pb-16">
          <p className="text-xs uppercase tracking-[0.28em] text-charcoal/50">
            01 / Pembuka
          </p>
          <h2 className="mt-4 font-heading text-3xl font-normal text-charcoal sm:text-5xl">
            {invitation.salutationGreeting}
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-charcoal/75">
            {invitation.openingText}
          </p>
          <SacredQuoteSection
            salutation={invitation.salutation}
            palette={palette}
          />
        </Reveal>

        {/* Couple Asymmetric Grid */}
        <Reveal className="border-b border-charcoal/15 py-16">
          <p className="text-xs uppercase tracking-[0.28em] text-charcoal/50">
            02 / Mempelai
          </p>
          <div className="mt-10 grid gap-12 md:grid-cols-2">
            <div className="space-y-4">
              <div className="relative aspect-[4/5] w-full max-w-xs bg-[#F5F4F0]">
                <Image
                  src={invitation.groomPhoto || "/images/demo/groom.svg"}
                  alt={invitation.groomName}
                  fill
                  sizes="320px"
                  className="object-cover"
                />
              </div>
              <h3 className="font-heading text-4xl font-normal text-charcoal">
                {invitation.groomName}
              </h3>
              <p className="text-sm text-charcoal/70">
                {invitation.groomParents}
              </p>
              {invitation.groomBio ? (
                <p className="text-xs text-charcoal/55">{invitation.groomBio}</p>
              ) : null}
            </div>

            <div className="space-y-4 md:mt-16">
              <div className="relative aspect-[4/5] w-full max-w-xs bg-[#F5F4F0]">
                <Image
                  src={invitation.bridePhoto || "/images/demo/bride.svg"}
                  alt={invitation.brideName}
                  fill
                  sizes="320px"
                  className="object-cover"
                />
              </div>
              <h3 className="font-heading text-4xl font-normal text-charcoal">
                {invitation.brideName}
              </h3>
              <p className="text-sm text-charcoal/70">
                {invitation.brideParents}
              </p>
              {invitation.brideBio ? (
                <p className="text-xs text-charcoal/55">{invitation.brideBio}</p>
              ) : null}
            </div>
          </div>
        </Reveal>

        {/* Events & Countdown */}
        <Reveal className="border-b border-charcoal/15 py-16">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-charcoal/50">
                03 / Agenda &amp; Waktu
              </p>
              <h2 className="mt-3 font-heading text-4xl font-normal text-charcoal sm:text-5xl">
                Jadwal Pernikahan
              </h2>
            </div>
            {primaryEvent ? (
              <div className="w-full max-w-sm">
                <CountdownTimer
                  targetDateIso={primaryEvent.date}
                  boxClassName="rounded-none border-charcoal/20 bg-[#FAF9F6]"
                  numberClassName="text-charcoal font-normal"
                  labelClassName="text-charcoal/55"
                />
              </div>
            ) : null}
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {invitation.events.map((ev) => (
              <div
                key={ev.id}
                className="border border-charcoal/15 bg-[#FAF9F6] p-8"
              >
                <p className="text-xs uppercase tracking-[0.25em] text-charcoal/55">
                  {ev.type === "AKAD" ? "Akad / Pemberkatan" : "Resepsi"}
                </p>
                <p className="mt-4 font-heading text-3xl text-charcoal">
                  {formatIndonesianDate(ev.date)}
                </p>
                <p className="mt-1 text-sm text-charcoal/70">
                  {ev.startTime}
                  {ev.endTime ? ` – ${ev.endTime}` : ""}
                </p>
                <p className="mt-5 font-medium text-charcoal">{ev.venueName}</p>
                <p className="mt-1 text-sm text-charcoal/65">{ev.address}</p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {ev.mapsUrl ? (
                    <a
                      href={ev.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 border-b border-charcoal pb-0.5 text-xs font-medium uppercase tracking-widest text-charcoal hover:opacity-70"
                    >
                      Lihat Peta Lokasi
                      <ArrowUpRight className="h-3.5 w-3.5" />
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

        {/* Gallery */}
        {invitation.gallery.length > 0 ? (
          <Reveal className="border-b border-charcoal/15 py-16">
            <p className="mb-8 text-xs uppercase tracking-[0.28em] text-charcoal/50">
              04 / Dokumentasi
            </p>
            <GalleryWithLightbox
              photos={invitation.gallery}
              frameClassName="rounded-none bg-[#F5F4F0]"
            />
          </Reveal>
        ) : null}

        {/* Love Story */}
        {invitation.loveStories.length > 0 ? (
          <Reveal className="border-b border-charcoal/15 py-16">
            <p className="text-xs uppercase tracking-[0.28em] text-charcoal/50">
              05 / Cerita Kami
            </p>
            <div className="mt-8 grid gap-8 md:grid-cols-3">
              {invitation.loveStories.map((story) => (
                <div key={story.id} className="border-t border-charcoal/20 pt-4">
                  <p className="text-xs uppercase tracking-widest text-charcoal/50">
                    {story.date}
                  </p>
                  <h3 className="mt-2 font-heading text-2xl text-charcoal">
                    {story.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/70">
                    {story.body}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        ) : null}

        {/* Interactive Games */}
        {invitation.enableGame ? (
          <Reveal className="border-b border-charcoal/15 py-16">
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

        {/* Gift */}
        {invitation.giftAccounts.length > 0 ? (
          <Reveal className="border-b border-charcoal/15 py-16">
            <div className="mb-8 text-center">
              <p className="text-xs uppercase tracking-[0.28em] text-charcoal/50">
                06 / Tanda Kasih
              </p>
              <h2 className="mt-2 font-heading text-4xl font-normal">
                Amplop Digital
              </h2>
            </div>
            <GiftCards accounts={invitation.giftAccounts} tokens={TOKENS} />
          </Reveal>
        ) : null}

        {/* RSVP & Wishes */}
        <Reveal className="py-16">
          <RsvpAndWishesSection
            invitationId={invitation.id}
            defaultGuestName={guestName}
            initialWishes={invitation.wishes}
            isDemo={isDemo}
            tokens={TOKENS}
          />
        </Reveal>

        {/* Closing */}
        <Reveal className="border-t border-charcoal/15 pt-14">
          <p className="max-w-xl text-base leading-relaxed text-charcoal/75">
            {invitation.closingText}
          </p>
          <p className="mt-8 font-heading text-5xl font-normal text-charcoal">
            {invitation.groomNick || invitation.groomName} &amp;{" "}
            {invitation.brideNick || invitation.brideName}
          </p>
          {!invitation.removeWatermark ? (
            <p className="mt-10 text-xs text-charcoal/45">
              Diterbitkan melalui{" "}
              <Link href="/" className="underline">
                {SITE_NAME}
              </Link>
            </p>
          ) : null}
        </Reveal>
      </main>
    </div>
  );
}
