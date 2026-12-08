"use client";

import * as React from "react";
import { Volume2, VolumeX } from "lucide-react";

export function useInvitationAudio(musicUrl: string | null) {
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const [isOpened, setIsOpened] = React.useState(false);
  const [isMuted, setIsMuted] = React.useState(false);

  React.useEffect(() => {
    if (!isOpened) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpened]);

  function openInvitation() {
    setIsOpened(true);
    if (audioRef.current && musicUrl) {
      audioRef.current.muted = false;
      setIsMuted(false);
      void audioRef.current.play().catch(() => {
        // Autoplay restriction handled gracefully
      });
    }
  }

  function toggleMute() {
    if (!audioRef.current) return;
    if (audioRef.current.paused) {
      audioRef.current.muted = false;
      setIsMuted(false);
      void audioRef.current.play().catch(() => {});
      return;
    }
    const nextMuted = !isMuted;
    audioRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  }

  return {
    audioRef,
    isOpened,
    isMuted,
    openInvitation,
    toggleMute,
  };
}

export function AudioAndWatermarkOverlay({
  musicUrl,
  audioRef,
  isOpened,
  isMuted,
  onToggleMute,
  isPreviewWatermark,
}: {
  musicUrl: string | null;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  isOpened: boolean;
  isMuted: boolean;
  onToggleMute: () => void;
  isPreviewWatermark?: boolean;
}) {
  return (
    <>
      {musicUrl ? (
        <audio ref={audioRef} src={musicUrl} loop preload="none" />
      ) : null}

      {isOpened && musicUrl ? (
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? "Nyalakan musik latar" : "Matikan musik latar"}
          className="fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-gold/45 bg-charcoal/85 text-ivory shadow-soft backdrop-blur-sm transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          {isMuted ? (
            <VolumeX className="h-4 w-4 text-gold" />
          ) : (
            <Volume2 className="h-4 w-4 text-gold" />
          )}
        </button>
      ) : null}

      {isPreviewWatermark ? (
        <div
          aria-label="Mode pratinjau undangan belum aktif"
          className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4"
        >
          <div className="rounded-full border border-gold/50 bg-charcoal/90 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory shadow-soft">
            Mode Pratinjau &bull; Abadikan Momen (Belum Aktif)
          </div>
        </div>
      ) : null}
    </>
  );
}
