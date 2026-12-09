import type { QuizQuestionItem } from "@/lib/palettes";

export interface GameScoreView {
  id: string;
  guestName: string;
  gameType: "QUIZ" | "BOUQUET" | "MEMORY";
  score: number;
  createdAt: string;
}

export interface InvitationViewData {
  id: string;
  slug: string;
  themeSlug: string;
  colorPalette: string;
  salutation: "ISLAMI" | "UMUM" | "KRISTIANI";
  salutationGreeting: string;
  groomName: string;
  groomNick: string;
  groomParents: string;
  groomBio: string | null;
  groomPhoto: string | null;
  brideName: string;
  brideNick: string;
  brideParents: string;
  brideBio: string | null;
  bridePhoto: string | null;
  openingText: string;
  closingText: string;
  musicUrl: string | null;
  enableGame: boolean;
  quizQuestions: QuizQuestionItem[];
  dressCode: string | null;
  liveStreamUrl: string | null;
  removeWatermark: boolean;
  events: Array<{
    id: string;
    type: "AKAD" | "RESEPSI";
    date: string;
    startTime: string;
    endTime: string | null;
    venueName: string;
    address: string;
    mapsUrl: string | null;
  }>;
  gallery: Array<{
    id: string;
    url: string;
    caption: string | null;
  }>;
  loveStories: Array<{
    id: string;
    title: string;
    date: string;
    body: string;
  }>;
  giftAccounts: Array<{
    id: string;
    type: "BANK" | "EWALLET";
    provider: string;
    accountName: string;
    accountNumber: string;
    qrUrl: string | null;
  }>;
  gameScores: GameScoreView[];
  wishes: Array<{
    id: string;
    name: string;
    message: string;
    createdAt: string;
  }>;
}

export interface ThemeComponentProps {
  invitation: InvitationViewData;
  guestName: string;
  isPreviewWatermark?: boolean;
  isDemo?: boolean;
}

export interface ThemeStyleTokens {
  cardClass: string;
  accentTextClass: string;
  buttonClass: string;
  outlineButtonClass: string;
  inputClass: string;
  badgeClass: string;
}
