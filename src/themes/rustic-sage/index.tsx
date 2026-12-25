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
    "rounded-3xl border border-[#4F6658]/25 bg-[#FBF9F3] text-[#28362D] shadow-sm",
  accentTextClass: "text-[#4F6658]",
  buttonClass:
    "rounded-full bg-[#384B3F] text-[#FAF8F2] hover:bg-[#2F3E36]",
  outlineButtonClass:
    "rounded-full border border-[#4F6658]/40 text-[#28362D] hover:bg-[#E4EBE4]",
  inputClass:
    "rounded-2xl border border-[#4F6658]/30 bg-white/90 text-[#28362D] focus:border-[#384B3F] focus:outline-none",
  badgeClass:
    "rounded-full border border-[#4F6658]/30 bg-[#E4EBE4] text-[#28362D]",
};

function BotanicalLeafDivider() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 24"
      className="mx-auto my-4 h-5 w-36 text-[#4F6658]"
      fill="none"
    >
      <path
        d="M12 12 H76 M104 12 H168"
        stroke="currentColor"
        strokeOpacity="0.4"
      />
      <path
        d="M90 4 C83 9 83 15 90 20 C97 15 97 9 90 4 Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function RusticSageTheme({
  invitation,
  guestName,
  isPreviewWatermark,
  isDemo,
}: ThemeComponentProps) {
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

      {/* Arch Botanical Cover */}
      {!isOpened ? (
        <section
          aria-label="Sampul undangan rustic sage"
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#E5ECE4] p-4 sm:p-8"
        >
          <div className="flex h-full max-h-[760px] w-full max-w-md flex-col items-center justify-between rounded-t-[11rem] rounded-b-3xl border border-[#4F6658]/35 bg-[#FBF9F3] px-7 py-14 text-center shadow-soft sm:px-10">
            <p className="mt-4 text-xs uppercase tracking-[0.26em] text-[#4F6658]">
              Perayaan Pernikahan
            </p>

            <div>
              <h1 className="font-heading text-5xl font-semibold text-[#28362D] sm:text-6xl">
                {coupleShort}
              </h1>
              <BotanicalLeafDivider />
              {primaryEvent ? (
                <p className="text-sm text-[#4F6658]">
                  {formatIndonesianDate(primaryEvent.date)}
                </p>
              ) : null}
            </div>

            <div className="w-full space-y-4">
              <div className="rounded-2xl bg-[#E9EFE8] px-5 py-4">
                <p className="text-xs text-[#4F6658]">
                  Kepada Yth. Bapak/Ibu/Saudara/i
                </p>
                <p className="mt-1 font-heading text-2xl font-semibold text-[#28362D]">
                  {guestName}
                </p>
              </div>
              <button
                type="button"
                onClick={openInvitation}
                className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[#384B3F] px-8 text-xs font-medium uppercase tracking-[0.2em] text-[#FAF8F2] transition-colors hover:bg-[#2F3E36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F6658]"
              >
                Buka Undangan
              </button>
            </div>
          </div>
        </section>
      ) : null}

      <main className="mx-auto max-w-4xl space-y-12 px-4 py-14 sm:px-6 sm:py-20">
        {/* Opening Card */}
        <Reveal className="rounded-3xl border border-[#4F6658]/25 bg-[#FBF9F3] px-6 py-12 text-center shadow-sm sm:px-12">
          <p className="font-heading text-2xl font-semibold text-[#4F6658] sm:text-3xl">
            {invitation.salutationGreeting}
          </p>
          <BotanicalLeafDivider />
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[#28362D]/80 sm:text-base">
            {invitation.openingText}
          </p>
          <SacredQuoteSection
            salutation={invitation.salutation}
            palette={palette}
          />

          <div className="mt-12 grid gap-10 md:grid-cols-2">
            <div>
              <div className="relative mx-auto aspect-[4/5] w-48 overflow-hidden rounded-t-full rounded-b-2xl border border-[#4F6658]/35 bg-[#E4EBE4]">
                <Image
                  src={invitation.groomPhoto || "/images/demo/groom.svg"}
                  alt={invitation.groomName}
                  fill
                  sizes="200px"
                  className="object-cover"
                />
              </div>
              <h2 className="mt-4 font-heading text-3xl font-semibold">
                {invitation.groomName}
              </h2>
              <p className="mt-1 text-sm text-[#28362D]/75">
                {invitation.groomParents}
              </p>
              {invitation.groomBio ? (
                <p className="mx-auto mt-1.5 max-w-xs text-xs text-[#4F6658]">
                  {invitation.groomBio}
                </p>
              ) : null}
            </div>

            <div>
              <div className="relative mx-auto aspect-[4/5] w-48 overflow-hidden rounded-t-full rounded-b-2xl border border-[#4F6658]/35 bg-[#E4EBE4]">
                <Image
                  src={invitation.bridePhoto || "/images/demo/bride.svg"}
                  alt={invitation.brideName}
                  fill
                  sizes="200px"
                  className="object-cover"
                />
              </div>
              <h2 className="mt-4 font-heading text-3xl font-semibold">
                {invitation.brideName}
              </h2>
              <p className="mt-1 text-sm text-[#28362D]/75">
                {invitation.brideParents}
              </p>
              {invitation.brideBio ? (
                <p className="mx-auto mt-1.5 max-w-xs text-xs text-[#4F6658]">
                  {invitation.brideBio}
                </p>
              ) : null}
            </div>
          </div>
        </Reveal>

        {/* Countdown & Events */}
        <Reveal className="rounded-3xl border border-[#4F6658]/25 bg-[#FBF9F3] px-6 py-12 text-center shadow-sm sm:px-12">
          <p className="text-xs uppercase tracking-[0.25em] text-[#4F6658]">
            Menghitung Hari
          </p>
          <h2 className="mt-2 font-heading text-3xl font-semibold sm:text-4xl">
            Waktu &amp; Lokasi Acara
          </h2>
          <BotanicalLeafDivider />

          {primaryEvent ? (
            <div className="my-8">
              <CountdownTimer
                targetDateIso={primaryEvent.date}
                boxClassName="border-[#4F6658]/25 bg-[#E9EFE8]"
                numberClassName="text-[#28362D]"
                labelClassName="text-[#4F6658]"
              />
            </div>
          ) : null}

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {invitation.events.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col justify-between rounded-2xl border border-[#4F6658]/25 bg-[#F4F6F2] p-6"
              >
                <div>
                  <span className="inline-block rounded-full bg-[#E1E9E0] px-3 py-1 text-xs font-medium text-[#384B3F]">
                    {ev.type === "AKAD"
                      ? "Akad / Pemberkatan"
                      : "Resepsi Pernikahan"}
                  </span>
                  <p className="mt-4 font-heading text-2xl font-semibold">
                    {formatIndonesianDate(ev.date)}
                  </p>
                  <p className="mt-1 text-sm text-[#4F6658]">
                    {ev.startTime}
                    {ev.endTime ? ` – ${ev.endTime}` : ""}
                  </p>
                  <p className="mt-4 font-heading text-xl font-semibold">
                    {ev.venueName}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#28362D]/75">
                    {ev.address}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                  {ev.mapsUrl ? (
                    <a
                      href={ev.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[#384B3F] px-4 text-xs font-medium text-[#FAF8F2] hover:bg-[#2F3E36]"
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
        </Reveal>

        {/* Gallery */}
        {invitation.gallery.length > 0 ? (
          <Reveal className="rounded-3xl border border-[#4F6658]/25 bg-[#FBF9F3] p-6 shadow-sm sm:p-10">
            <div className="mb-8 text-center">
              <p className="text-xs uppercase tracking-[0.25em] text-[#4F6658]">
                Kenangan Indah
              </p>
              <h2 className="mt-1 font-heading text-3xl font-semibold sm:text-4xl">
                Galeri Foto
              </h2>
              <BotanicalLeafDivider />
            </div>
            <GalleryWithLightbox
              photos={invitation.gallery}
              frameClassName="rounded-2xl border border-[#4F6658]/20 bg-[#E9EFE8]"
            />
          </Reveal>
        ) : null}

        {/* Love Story */}
        {invitation.loveStories.length > 0 ? (
          <Reveal className="rounded-3xl border border-[#4F6658]/25 bg-[#FBF9F3] p-6 shadow-sm sm:p-10">
            <div className="mb-8 text-center">
              <p className="text-xs uppercase tracking-[0.25em] text-[#4F6658]">
                Cerita Kami
              </p>
              <h2 className="mt-1 font-heading text-3xl font-semibold sm:text-4xl">
                Perjalanan Cinta
              </h2>
              <BotanicalLeafDivider />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {invitation.loveStories.map((story) => (
                <div
                  key={story.id}
                  className="rounded-2xl border border-[#4F6658]/20 bg-[#F4F6F2] p-5"
                >
                  <p className="text-xs font-medium text-[#4F6658]">
                    {story.date}
                  </p>
                  <h3 className="mt-1 font-heading text-2xl font-semibold">
                    {story.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#28362D]/75">
                    {story.body}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        ) : null}

        {/* Interactive Games */}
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
              <p className="text-xs uppercase tracking-[0.25em] text-[#4F6658]">
                Tanda Kasih
              </p>
              <h2 className="mt-1 font-heading text-3xl font-semibold sm:text-4xl">
                Amplop Digital
              </h2>
            </div>
            <GiftCards accounts={invitation.giftAccounts} tokens={TOKENS} />
          </Reveal>
        ) : null}

        {/* RSVP & Wishes */}
        <Reveal>
          <RsvpAndWishesSection
            invitationId={invitation.id}
            defaultGuestName={guestName}
            initialWishes={invitation.wishes}
            isDemo={isDemo}
            tokens={TOKENS}
          />
        </Reveal>

        {/* Closing */}
        <Reveal className="rounded-3xl border border-[#4F6658]/25 bg-[#FBF9F3] px-6 py-12 text-center shadow-sm sm:px-12">
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#28362D]/80 sm:text-base">
            {invitation.closingText}
          </p>
          <BotanicalLeafDivider />
          <p className="font-heading text-4xl font-semibold">{coupleShort}</p>
          {!invitation.removeWatermark ? (
            <p className="mt-8 text-xs text-[#4F6658]/70">
              Dirangkai dengan{" "}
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
