import type { Metadata } from "next";
import Link from "next/link";
import { HeartHandshake, Plus } from "lucide-react";
import { requireUser } from "@/server/auth";
import { db } from "@/server/db";
import { SITE_URL } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  InvitationCard,
  type DashboardInvitationItem,
} from "@/components/dashboard/invitation-card";

export const metadata: Metadata = {
  title: "Dasbor Undangan",
};

export default async function DashboardOverviewPage() {
  const user = await requireUser();

  const invitations = await db.invitation.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    include: {
      theme: { select: { name: true } },
      package: { select: { name: true } },
      events: { orderBy: { date: "asc" }, take: 1 },
      _count: {
        select: {
          guests: true,
          rsvps: true,
        },
      },
    },
  });

  const now = new Date();
  const items: DashboardInvitationItem[] = invitations.map((inv) => {
    const isExpired =
      inv.status === "AKTIF" && inv.expiresAt && inv.expiresAt < now;
    return {
      id: inv.id,
      slug: inv.slug,
      status: isExpired ? "KEDALUWARSA" : inv.status,
      groomNick: inv.groomNick,
      brideNick: inv.brideNick,
      groomName: inv.groomName,
      brideName: inv.brideName,
      themeName: inv.theme.name,
      packageName: inv.package?.name ?? null,
      primaryEventDate: inv.events[0]?.date.toISOString() ?? null,
      guestCount: inv._count.guests,
      rsvpCount: inv._count.rsvps,
      expiresAt: inv.expiresAt?.toISOString() ?? null,
    };
  });

  const activeCount = items.filter((i) => i.status === "AKTIF").length;
  const totalGuests = items.reduce((acc, cur) => acc + cur.guestCount, 0);
  const totalRsvps = items.reduce((acc, cur) => acc + cur.rsvpCount, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-gold">
            Selamat Datang, {user.name}
          </p>
          <h1 className="mt-1 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
            Ringkasan Undangan Anda
          </h1>
        </div>
        <Button size="md" asChild>
          <Link href="/dashboard/undangan/baru">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Buat Undangan Baru
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-gold/25 bg-white/85 p-5">
          <p className="text-xs text-charcoal/60">Undangan Aktif</p>
          <p className="mt-1 font-heading text-3xl font-semibold text-charcoal">
            {activeCount}{" "}
            <span className="text-sm font-normal text-charcoal/55">
              dari {items.length} draf
            </span>
          </p>
        </Card>
        <Card className="border-gold/25 bg-white/85 p-5">
          <p className="text-xs text-charcoal/60">Total Daftar Tamu</p>
          <p className="mt-1 font-heading text-3xl font-semibold text-charcoal">
            {totalGuests}
          </p>
        </Card>
        <Card className="border-gold/25 bg-white/85 p-5">
          <p className="text-xs text-charcoal/60">Total Konfirmasi RSVP</p>
          <p className="mt-1 font-heading text-3xl font-semibold text-charcoal">
            {totalRsvps}
          </p>
        </Card>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={HeartHandshake}
          title="Belum ada undangan yang dibuat"
          description="Mulai rancang draf undangan pernikahan Anda secara bertahap. Anda dapat mencoba pratinjaunya sebelum mengaktifkan paket."
          action={
            <Button asChild>
              <Link href="/dashboard/undangan/baru">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Buat Undangan Baru
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {items.map((item) => (
            <InvitationCard key={item.id} item={item} siteUrl={SITE_URL} />
          ))}
        </div>
      )}
    </div>
  );
}
