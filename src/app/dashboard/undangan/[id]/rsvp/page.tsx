import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/server/auth";
import { db } from "@/server/db";
import { RsvpRecapClient } from "@/components/dashboard/rsvp-recap";

export const metadata: Metadata = {
  title: "Rekap RSVP dan Ucapan",
};

export default async function RsvpRecapPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [user, { id }] = await Promise.all([requireUser(), params]);

  const invitation = await db.invitation.findFirst({
    where: user.role === "ADMIN" ? { id } : { id, userId: user.id },
    include: {
      rsvps: { orderBy: { createdAt: "desc" } },
      wishes: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!invitation) {
    notFound();
  }

  const coupleLabel =
    invitation.groomNick && invitation.brideNick
      ? `${invitation.groomNick} & ${invitation.brideNick}`
      : invitation.slug;

  return (
    <RsvpRecapClient
      invitationId={invitation.id}
      slug={invitation.slug}
      coupleLabel={coupleLabel}
      rsvps={invitation.rsvps.map((r) => ({
        id: r.id,
        guestName: r.guestName,
        status: r.status,
        guestCount: r.guestCount,
        createdAt: r.createdAt.toISOString(),
      }))}
      initialWishes={invitation.wishes.map((w) => ({
        id: w.id,
        name: w.name,
        message: w.message,
        createdAt: w.createdAt.toISOString(),
      }))}
    />
  );
}
