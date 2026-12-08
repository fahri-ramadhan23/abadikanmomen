"use client";

import * as React from "react";
import { Award, Flower2, HelpCircle, RotateCcw, Sparkles, Trophy } from "lucide-react";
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

  const [tab, setTab] = React.useState<"QUIZ" | "BOUQUET">("QUIZ");
  const [playerName, setPlayerName] = React.useState(prefilled);
  const [scores, setScores] = React.useState<GameScoreView[]>(initialScores);
  const [savingScore, setSavingScore] = React.useState(false);
  const [scoreSavedMsg, setScoreSavedMsg] = React.useState<string | null>(null);

  // Quiz state
  const [qIndex, setQIndex] = React.useState(0);
  const [pickedOption, setPickedOption] = React.useState<number | null>(null);
  const [correctCount, setCorrectCount] = React.useState(0);
  const [quizFinished, setQuizFinished] = React.useState(false);

  // Bouquet Catcher arcade mini-game state
  const [playingBouquet, setPlayingBouquet] = React.useState(false);
  const [bouquetTimeLeft, setBouquetTimeLeft] = React.useState(18);
  const [bouquetScore, setBouquetScore] = React.useState(0);
  const [bouquetFinished, setBouquetFinished] = React.useState(false);
  const [items, setItems] = React.useState<FallingItem[]>([]);
  const nextItemId = React.useRef(1);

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

  async function recordLeaderboardScore(
    gameType: "QUIZ" | "BOUQUET",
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
          Hiburan Tamu Undangan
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
          Ikuti permainan seru sambil menantikan hari bahagia {coupleShort} dan
          catatkan nama Anda di papan skor tertinggi.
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
          className="rounded-3xl border p-6 shadow-sm lg:col-span-7"
        >
          {/* Switch Tabs */}
          <div
            style={{ backgroundColor: palette.surface }}
            className="grid grid-cols-2 gap-1.5 rounded-2xl p-1.5"
          >
            <button
              type="button"
              onClick={() => {
                setTab("QUIZ");
                setScoreSavedMsg(null);
              }}
              style={
                tab === "QUIZ"
                  ? {
                      backgroundColor: palette.primary,
                      color: palette.primaryFg,
                    }
                  : { color: palette.text }
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-medium transition-colors"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              Kuis Kenal Mempelai
            </button>

            <button
              type="button"
              onClick={() => {
                setTab("BOUQUET");
                setScoreSavedMsg(null);
              }}
              style={
                tab === "BOUQUET"
                  ? {
                      backgroundColor: palette.primary,
                      color: palette.primaryFg,
                    }
                  : { color: palette.text }
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-medium transition-colors"
            >
              <Flower2 className="h-3.5 w-3.5" />
              Tangkap Buket Bunga
            </button>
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
                      ? `Wah, sahabat sejati ${coupleShort}!`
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
                    <p className="mt-3 text-xs font-medium" style={{ color: palette.accent }}>
                      {scoreSavedMsg}
                    </p>
                  ) : null}
                </div>
              )}
            </div>
          ) : (
            /* TAB 2: BOUQUET CATCHER ARCADE MINI-GAME */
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
                              : palette.primary,
                          borderColor: palette.border,
                        }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border shadow-sm transition-transform active:scale-75"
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
          )}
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
                  <div className="flex items-center gap-2.5 min-w-0">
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
