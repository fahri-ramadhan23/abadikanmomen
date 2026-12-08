import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/server/auth";
import { db } from "@/server/db";
import { SITE_URL } from "@/lib/constants";
import { GuestManager } from "@/components/dashboard/guest-manager";

export const metadata: Metadata = {
  title: "Kelola Daftar Tamu",
};

export default async function TamuPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [user, { id }] = await Promise.all([requireUser(), params]);

  const invitation = await db.invitation.findFirst({
    where: user.role === "ADMIN" ? { id } : { id, userId: user.id },
    include: {
      guests: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!invitation) {
    notFound();
  }

  const coupleLabel =
    invitation.groomNick && invitation.brideNick
      ? `${invitation.groomNick} & ${invitation.brideNick}`
      : invitation.groomName && invitation.brideName
        ? `${invitation.groomName} & ${invitation.brideName}`
        : invitation.slug;

  return (
    <GuestManager
      invitationId={invitation.id}
      slug={invitation.slug}
      coupleLabel={coupleLabel}
      siteUrl={SITE_URL}
      initialGuests={invitation.guests.map((g) => ({
        id: g.id,
        name: g.name,
        phone: g.phone ?? "",
        sentAt: g.sentAt ? g.sentAt.toISOString() : null,
      }))}
    />
  );
}
