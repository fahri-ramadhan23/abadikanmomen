"use client";

import * as React from "react";
import {
  Award,
  Crown,
  Flower2,
  Gem,
  Grid2x2Check,
  Heart,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Trophy,
} from "lucide-react";
import type { ColorPaletteOption, QuizQuestionItem } from "@/lib/palettes";
import type { GameScoreView } from "@/themes/types";
import { submitGameScoreAction } from "@/server/actions/public-invitation";

interface FallingItem {
  id: number;
  x: number;
  y: number;
  speed: number;
  points: number;
  kind: "bouquet" | "ring" | "star";
}

type MemorySymbol = "ring" | "flower" | "heart" | "crown" | "star" | "trophy";

interface MemoryCard {
  id: number;
  symbol: MemorySymbol;
  matched: boolean;
}

const MEMORY_SYMBOLS: MemorySymbol[] = [
  "ring",
  "flower",
  "heart",
  "crown",
  "star",
  "trophy",
];

function createShuffledDeck(): MemoryCard[] {
  const pairs = [...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS];
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pairs[i]!;
    pairs[i] = pairs[j]!;
    pairs[j] = tmp;
  }
  return pairs.map((symbol, index) => ({
    id: index,
    symbol,
    matched: false,
  }));
}

function renderMemoryIcon(symbol: MemorySymbol) {
  switch (symbol) {
    case "ring":
      return <Gem className="h-5 w-5" />;
    case "flower":
      return <Flower2 className="h-5 w-5" />;
    case "heart":
      return <Heart className="h-5 w-5" />;
    case "crown":
      return <Crown className="h-5 w-5" />;
    case "star":
      return <Sparkles className="h-5 w-5" />;
    case "trophy":
      return <Award className="h-5 w-5" />;
  }
}

export function WeddingGamesSection({
  invitationId,
  coupleShort,
  defaultGuestName,
  questions,
  initialScores,
  palette,
  isDemo = false,
}: {
  invitationId: string;
  coupleShort: string;
  defaultGuestName: string;
  questions: QuizQuestionItem[];
  initialScores: GameScoreView[];
  palette: ColorPaletteOption;
  isDemo?: boolean;
}) {
  const prefilled =
    defaultGuestName && defaultGuestName !== "Tamu Undangan"
      ? defaultGuestName
      : "";

  const [tab, setTab] = React.useState<"QUIZ" | "BOUQUET" | "MEMORY">("QUIZ");
  const [playerName, setPlayerName] = React.useState(prefilled);
  const [scores, setScores] = React.useState<GameScoreView[]>(initialScores);
  const [savingScore, setSavingScore] = React.useState(false);
  const [scoreSavedMsg, setScoreSavedMsg] = React.useState<string | null>(null);

  // 1. Quiz state
  const [qIndex, setQIndex] = React.useState(0);
  const [pickedOption, setPickedOption] = React.useState<number | null>(null);
  const [correctCount, setCorrectCount] = React.useState(0);
  const [quizFinished, setQuizFinished] = React.useState(false);

  // 2. Bouquet Catcher state
  const [playingBouquet, setPlayingBouquet] = React.useState(false);
  const [bouquetTimeLeft, setBouquetTimeLeft] = React.useState(18);
  const [bouquetScore, setBouquetScore] = React.useState(0);
  const [bouquetFinished, setBouquetFinished] = React.useState(false);
  const [items, setItems] = React.useState<FallingItem[]>([]);
  const nextItemId = React.useRef(1);

  // 3. Memory Match state
  const [deck, setDeck] = React.useState<MemoryCard[]>(() =>
    MEMORY_SYMBOLS.concat(MEMORY_SYMBOLS).map((symbol, id) => ({
      id,
      symbol,
      matched: false,
    }))
  );
  const [flippedIds, setFlippedIds] = React.useState<number[]>([]);
  const [moves, setMoves] = React.useState(0);
  const [memoryLocked, setMemoryLocked] = React.useState(false);

  React.useEffect(() => {
    setDeck(createShuffledDeck());
  }, []);

  React.useEffect(() => {
    if (!playingBouquet) return;

    const timerId = window.setInterval(() => {
      setBouquetTimeLeft((t) => {
        if (t <= 1) {
          setPlayingBouquet(false);
          setBouquetFinished(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    const tickId = window.setInterval(() => {
      setItems((prev) => {
        const moved = prev
          .map((item) => ({ ...item, y: item.y + item.speed }))
          .filter((item) => item.y < 102);

        if (moved.length < 6 && Math.random() < 0.48) {
          const roll = Math.random();
          const kind: FallingItem["kind"] =
            roll > 0.75 ? "ring" : roll > 0.3 ? "bouquet" : "star";
          const points = kind === "ring" ? 25 : kind === "bouquet" ? 15 : 10;
          moved.push({
            id: nextItemId.current++,
            x: 10 + Math.random() * 78,
            y: -8,
            speed: 2.3 + Math.random() * 2.1,
            points,
            kind,
          });
        }
        return moved;
      });
    }, 75);

    return () => {
      window.clearInterval(timerId);
      window.clearInterval(tickId);
    };
  }, [playingBouquet]);

  function startBouquetGame() {
    setScoreSavedMsg(null);
    setBouquetScore(0);
    setBouquetTimeLeft(18);
    setBouquetFinished(false);
    setItems([]);
    setPlayingBouquet(true);
  }

  function catchItem(item: FallingItem) {
    setBouquetScore((s) => s + item.points);
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  }

  function handleSelectQuizOption(optIdx: number) {
    if (pickedOption !== null) return;
    setPickedOption(optIdx);
    const currentQ = questions[qIndex];
    const isCorrect = currentQ && optIdx === currentQ.answerIndex;
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
    }

    window.setTimeout(() => {
      if (qIndex + 1 < questions.length) {
        setQIndex((i) => i + 1);
        setPickedOption(null);
      } else {
        setQuizFinished(true);
      }
    }, 850);
  }

  function resetQuiz() {
    setQIndex(0);
    setPickedOption(null);
    setCorrectCount(0);
    setQuizFinished(false);
    setScoreSavedMsg(null);
  }

  function resetMemory() {
    setDeck(createShuffledDeck());
    setFlippedIds([]);
    setMoves(0);
    setMemoryLocked(false);
    setScoreSavedMsg(null);
  }

  function handleFlipCard(card: MemoryCard) {
    if (memoryLocked || card.matched || flippedIds.includes(card.id)) return;

    const nextFlipped = [...flippedIds, card.id];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const first = deck.find((c) => c.id === nextFlipped[0]);
      const second = deck.find((c) => c.id === nextFlipped[1]);

      if (first && second && first.symbol === second.symbol) {
        setDeck((prev) =>
          prev.map((c) =>
            c.id === first.id || c.id === second.id
              ? { ...c, matched: true }
              : c
          )
        );
        setFlippedIds([]);
      } else {
        setMemoryLocked(true);
        window.setTimeout(() => {
          setFlippedIds([]);
          setMemoryLocked(false);
        }, 650);
      }
    }
  }

  const memoryCompleted = deck.length > 0 && deck.every((c) => c.matched);
  const memoryScore = Math.max(60, 180 - Math.max(0, moves - 6) * 10);

  async function recordLeaderboardScore(
    gameType: "QUIZ" | "BOUQUET" | "MEMORY",
    finalScore: number
  ) {
    const clean = playerName.trim();
    if (clean.length < 2) {
      setScoreSavedMsg("Isi nama Anda (min. 2 huruf) untuk menyimpan skor.");
      return;
    }

    if (isDemo) {
      const entry: GameScoreView = {
        id: `demo-score-${Date.now()}`,
        guestName: clean,
        gameType,
        score: finalScore,
        createdAt: new Date().toISOString(),
      };
      setScores((prev) =>
        [entry, ...prev].sort((a, b) => b.score - a.score).slice(0, 10)
      );
      setScoreSavedMsg("Skor Anda berhasil masuk ke Papan Skor!");
      return;
    }

    setSavingScore(true);
    const res = await submitGameScoreAction({
      invitationId,
      guestName: clean,
      gameType,
      score: finalScore,
    });
    setSavingScore(false);

    if (!res.ok || !res.entry) {
      setScoreSavedMsg(res.error ?? "Gagal mencatat skor.");
      return;
    }

    setScores((prev) =>
      [res.entry, ...prev].sort((a, b) => b.score - a.score).slice(0, 10)
    );
    setScoreSavedMsg("Skor Anda berhasil tercatat di Papan Skor Tamu!");
  }

  const quizFinalScore =
    questions.length > 0
      ? Math.round((correctCount / questions.length) * 100)
      : 100;

  const currentQuestion = questions[qIndex];

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8 text-center">
        <p
          style={{ color: palette.accent }}
          className="text-xs font-semibold uppercase tracking-[0.25em]"
        >
          3 Permainan Interaktif Tamu
        </p>
        <h2
          style={{ color: palette.text }}
          className="mt-2 font-heading text-3xl font-semibold sm:text-4xl"
        >
          Mini-Game &amp; Kuis Mempelai
        </h2>
        <p
          style={{ color: palette.muted }}
          className="mx-auto mt-1.5 max-w-lg text-sm"
        >
          Pilih permainan favorit Anda sambil menantikan hari bahagia{" "}
          {coupleShort} dan catatkan skor tertinggi di papan peringkat tamu.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Game Arena */}
        <div
          style={{
            backgroundColor: palette.card,
            borderColor: palette.border,
            color: palette.text,
          }}
          className="rounded-3xl border p-5 shadow-sm sm:p-6 lg:col-span-7"
        >
          {/* 3 Game Switch Tabs */}
          <div
            style={{ backgroundColor: palette.surface }}
            className="grid grid-cols-3 gap-1 rounded-2xl p-1.5"
          >
            {(
              [
                ["QUIZ", "Kuis", HelpCircle],
                ["BOUQUET", "Tangkap Buket", Flower2],
                ["MEMORY", "Cocok Kartu", Grid2x2Check],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setTab(key);
                  setScoreSavedMsg(null);
                }}
                style={
                  tab === key
                    ? {
                        backgroundColor: palette.primary,
                        color: palette.primaryFg,
                      }
                    : { color: palette.text }
                }
                className="inline-flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-medium transition-colors"
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </div>

          {/* TAB 1: TRIVIA QUIZ */}
          {tab === "QUIZ" ? (
            <div className="mt-6">
              {!quizFinished && currentQuestion ? (
                <div>
                  <div className="flex items-center justify-between text-xs opacity-70">
                    <span>
                      Pertanyaan {qIndex + 1} dari {questions.length}
                    </span>
                    <span>Benar: {correctCount}</span>
                  </div>

                  <h3 className="mt-3 font-heading text-2xl font-semibold leading-snug">
                    {currentQuestion.question}
                  </h3>

                  <div className="mt-5 space-y-2.5">
                    {currentQuestion.options.map((opt, idx) => {
                      const isChosen = pickedOption === idx;
                      const isRight = idx === currentQuestion.answerIndex;
                      const showFeedback = pickedOption !== null;

                      let bgStyle = palette.surface;
                      let textStyle = palette.text;
                      if (showFeedback && isRight) {
                        bgStyle = "#DCFCE7";
                        textStyle = "#14532D";
                      } else if (showFeedback && isChosen && !isRight) {
                        bgStyle = "#FEE2E2";
                        textStyle = "#7F1D1D";
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={showFeedback}
                          onClick={() => handleSelectQuizOption(idx)}
                          style={{
                            backgroundColor: bgStyle,
                            color: textStyle,
                            borderColor: palette.border,
                          }}
                          className="flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-transform active:scale-[0.99]"
                        >
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="py-4 text-center">
                  <Award
                    className="mx-auto h-10 w-10"
                    style={{ color: palette.accent }}
                  />
                  <p className="mt-2 text-xs uppercase tracking-widest opacity-70">
                    Skor Kuis Anda
                  </p>
                  <p className="mt-1 font-heading text-5xl font-semibold">
                    {quizFinalScore}{" "}
                    <span className="text-lg font-normal">poin</span>
                  </p>
                  <p className="mt-1 text-sm opacity-80">
                    {quizFinalScore >= 80
                      ? `Sahabat sejati ${coupleShort}!`
                      : quizFinalScore >= 50
                        ? `Cukup kenal dekat dengan ${coupleShort}!`
                        : `Terima kasih sudah ikut menebak kisah ${coupleShort}!`}
                  </p>

                  <div className="mx-auto mt-5 flex max-w-xs flex-col gap-2.5">
                    <input
                      type="text"
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      placeholder="Nama Anda untuk Papan Skor"
                      style={{
                        borderColor: palette.border,
                        backgroundColor: palette.bg,
                        color: palette.text,
                      }}
                      className="h-10 rounded-xl border px-3.5 text-center text-sm"
                    />
                    <button
                      type="button"
                      disabled={savingScore}
                      onClick={() =>
                        void recordLeaderboardScore("QUIZ", quizFinalScore)
                      }
                      style={{
                        backgroundColor: palette.primary,
                        color: palette.primaryFg,
                      }}
                      className="h-10 rounded-full px-5 text-xs font-medium"
                    >
                      {savingScore ? "Menyimpan..." : "Simpan ke Papan Skor"}
                    </button>
                    <button
                      type="button"
                      onClick={resetQuiz}
                      className="inline-flex items-center justify-center gap-1.5 text-xs opacity-70 hover:opacity-100"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Mainkan Ulang Kuis
                    </button>
                  </div>

                  {scoreSavedMsg ? (
                    <p
                      className="mt-3 text-xs font-medium"
                      style={{ color: palette.accent }}
                    >
                      {scoreSavedMsg}
                    </p>
                  ) : null}
                </div>
              )}
            </div>
          ) : null}

          {/* TAB 2: BOUQUET CATCHER */}
          {tab === "BOUQUET" ? (
            <div className="mt-5">
              <div className="mb-3 flex items-center justify-between text-xs font-medium">
                <span>Waktu: {bouquetTimeLeft} dtk</span>
                <span>Skor: {bouquetScore} poin</span>
              </div>

              <div
                style={{
                  backgroundColor: palette.bg,
                  borderColor: palette.border,
                }}
                className="relative h-64 w-full overflow-hidden rounded-2xl border select-none"
              >
                {!playingBouquet && !bouquetFinished ? (
                  <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                    <Flower2
                      className="h-9 w-9"
                      style={{ color: palette.accent }}
                    />
                    <p className="mt-2 font-heading text-2xl font-semibold">
                      Tangkap Buket Pengantin!
                    </p>
                    <p className="mt-1 max-w-xs text-xs opacity-75">
                      Ketuk bunga (+15), bintang doa (+10), dan cincin emas
                      (+25) sebanyak mungkin dalam 18 detik.
                    </p>
                    <button
                      type="button"
                      onClick={startBouquetGame}
                      style={{
                        backgroundColor: palette.primary,
                        color: palette.primaryFg,
                      }}
                      className="mt-4 rounded-full px-6 py-2.5 text-xs font-medium"
                    >
                      Mulai Permainan
                    </button>
                  </div>
                ) : null}

                {playingBouquet
                  ? items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => catchItem(item)}
                        aria-label="Tangkap item"
                        style={{
                          left: `${item.x}%`,
                          top: `${item.y}%`,
                          backgroundColor:
                            item.kind === "ring"
                              ? palette.accent
                              : palette.surface,
                          color:
                            item.kind === "ring"
                              ? "#FFFFFF"
                              : palette.accent,
                          borderColor: palette.border,
                        }}
                        className="absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border shadow-sm transition-transform active:scale-75"
                      >
                        {item.kind === "ring" ? (
                          <Award className="h-5 w-5" />
                        ) : item.kind === "bouquet" ? (
                          <Flower2 className="h-5 w-5" />
                        ) : (
                          <Sparkles className="h-4 w-4" />
                        )}
                      </button>
                    ))
                  : null}

                {bouquetFinished ? (
                  <div className="flex h-full flex-col items-center justify-center p-5 text-center">
                    <p className="text-xs uppercase tracking-widest opacity-70">
                      Waktu Habis! Skor Anda
                    </p>
                    <p className="mt-1 font-heading text-4xl font-semibold">
                      {bouquetScore} poin
                    </p>
                    <div className="mt-3 flex w-full max-w-xs flex-col gap-2">
                      <input
                        type="text"
                        value={playerName}
                        onChange={(e) => setPlayerName(e.target.value)}
                        placeholder="Nama Anda untuk Papan Skor"
                        style={{
                          borderColor: palette.border,
                          backgroundColor: palette.card,
                          color: palette.text,
                        }}
                        className="h-9 rounded-xl border px-3 text-center text-xs"
                      />
                      <div className="flex justify-center gap-2">
                        <button
                          type="button"
                          disabled={savingScore}
                          onClick={() =>
                            void recordLeaderboardScore("BOUQUET", bouquetScore)
                          }
                          style={{
                            backgroundColor: palette.primary,
                            color: palette.primaryFg,
                          }}
                          className="h-9 flex-1 rounded-full px-4 text-xs font-medium"
                        >
                          {savingScore ? "Menyimpan..." : "Simpan Skor"}
                        </button>
                        <button
                          type="button"
                          onClick={startBouquetGame}
                          style={{ borderColor: palette.border }}
                          className="h-9 rounded-full border px-4 text-xs font-medium"
                        >
                          Main Lagi
                        </button>
                      </div>
                    </div>
                    {scoreSavedMsg ? (
                      <p
                        className="mt-2 text-xs font-medium"
                        style={{ color: palette.accent }}
                      >
                        {scoreSavedMsg}
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}

          {/* TAB 3: MEMORY MATCH CARD GAME */}
          {tab === "MEMORY" ? (
            <div className="mt-5">
              <div className="mb-3 flex items-center justify-between text-xs font-medium">
                <span>Langkah Tebakan: {moves}</span>
                <button
                  type="button"
                  onClick={resetMemory}
                  className="inline-flex items-center gap-1 opacity-75 hover:opacity-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Acak Ulang
                </button>
              </div>

              {!memoryCompleted ? (
                <div className="grid grid-cols-4 gap-2.5">
                  {deck.map((card) => {
                    const isFaceUp =
                      card.matched || flippedIds.includes(card.id);
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => handleFlipCard(card)}
                        aria-label={`Kartu memori ${card.id + 1}`}
                        style={{
                          backgroundColor: isFaceUp
                            ? palette.surface
                            : palette.bg,
                          borderColor: palette.border,
                          color: isFaceUp ? palette.accent : palette.muted,
                        }}
                        className="flex h-16 items-center justify-center rounded-2xl border font-heading text-lg font-semibold transition-transform active:scale-95"
                      >
                        {isFaceUp ? renderMemoryIcon(card.symbol) : "?"}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="py-5 text-center">
                  <Crown
                    className="mx-auto h-9 w-9"
                    style={{ color: palette.accent }}
                  />
                  <p className="mt-2 text-xs uppercase tracking-widest opacity-70">
                    Semua Pasangan Kartu Cocok ({moves} langkah)
                  </p>
                  <p className="mt-1 font-heading text-4xl font-semibold">
                    {memoryScore} poin
                  </p>
                  <div className="mx-auto mt-4 flex max-w-xs flex-col gap-2">
                    <input
                      type="text"
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      placeholder="Nama Anda untuk Papan Skor"
                      style={{
                        borderColor: palette.border,
                        backgroundColor: palette.bg,
                        color: palette.text,
                      }}
                      className="h-9 rounded-xl border px-3 text-center text-xs"
                    />
                    <div className="flex justify-center gap-2">
                      <button
                        type="button"
                        disabled={savingScore}
                        onClick={() =>
                          void recordLeaderboardScore("MEMORY", memoryScore)
                        }
                        style={{
                          backgroundColor: palette.primary,
                          color: palette.primaryFg,
                        }}
                        className="h-9 flex-1 rounded-full px-4 text-xs font-medium"
                      >
                        {savingScore ? "Menyimpan..." : "Simpan Skor"}
                      </button>
                      <button
                        type="button"
                        onClick={resetMemory}
                        style={{ borderColor: palette.border }}
                        className="h-9 rounded-full border px-4 text-xs font-medium"
                      >
                        Main Lagi
                      </button>
                    </div>
                  </div>
                  {scoreSavedMsg ? (
                    <p
                      className="mt-2 text-xs font-medium"
                      style={{ color: palette.accent }}
                    >
                      {scoreSavedMsg}
                    </p>
                  ) : null}
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Live Guest Leaderboard */}
        <div
          style={{
            backgroundColor: palette.card,
            borderColor: palette.border,
            color: palette.text,
          }}
          className="rounded-3xl border p-6 shadow-sm lg:col-span-5"
        >
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5" style={{ color: palette.accent }} />
            <h3 className="font-heading text-2xl font-semibold">
              Papan Skor Tamu
            </h3>
          </div>
          <p className="mt-1 text-xs opacity-70">
            Peringkat skor tertinggi dari para tamu undangan.
          </p>

          <div className="mt-4 space-y-2.5">
            {scores.length === 0 ? (
              <p className="py-10 text-center text-xs opacity-60">
                Belum ada skor tercatat. Jadilah juara pertama hari ini!
              </p>
            ) : (
              scores.slice(0, 8).map((entry, idx) => (
                <div
                  key={entry.id}
                  style={{
                    backgroundColor: idx === 0 ? palette.surface : palette.bg,
                    borderColor: palette.border,
                  }}
                  className="flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      style={{
                        backgroundColor:
                          idx < 3 ? palette.primary : palette.surface,
                        color: idx < 3 ? palette.primaryFg : palette.text,
                      }}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold"
                    >
                      {idx + 1}
                    </span>
                    <div className="truncate">
                      <p className="truncate font-medium">{entry.guestName}</p>
                      <p className="text-[10px] opacity-65">
                        {entry.gameType === "BOUQUET"
                          ? "Tangkap Buket"
                          : entry.gameType === "MEMORY"
                            ? "Cocok Kartu"
                            : "Kuis Mempelai"}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-heading text-lg font-semibold">
                    {entry.score} pt
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
