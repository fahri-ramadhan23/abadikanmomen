-- AlterTable
ALTER TABLE "Invitation" ADD COLUMN     "colorPalette" TEXT NOT NULL DEFAULT 'default',
ADD COLUMN     "dressCode" TEXT,
ADD COLUMN     "enableGame" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "liveStreamUrl" TEXT,
ADD COLUMN     "quizQuestions" JSONB;

-- CreateTable
CREATE TABLE "GameScore" (
    "id" TEXT NOT NULL,
    "invitationId" TEXT NOT NULL,
    "guestName" TEXT NOT NULL,
    "gameType" TEXT NOT NULL DEFAULT 'QUIZ',
    "score" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GameScore_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GameScore_invitationId_score_idx" ON "GameScore"("invitationId", "score");

-- AddForeignKey
ALTER TABLE "GameScore" ADD CONSTRAINT "GameScore_invitationId_fkey" FOREIGN KEY ("invitationId") REFERENCES "Invitation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
