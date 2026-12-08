import type { Metadata } from "next";
import Link from "next/link";
import { Receipt } from "lucide-react";
import { requireUser } from "@/server/auth";
import { db } from "@/server/db";
import { getPublicSiteConfig } from "@/server/queries/public";
import { buildWhatsAppUrl } from "@/lib/constants";
import { formatIndonesianDate, formatRupiah } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = {
  title: "Riwayat Pesanan",
};

export default async function UserOrdersPage() {
  const [user, site] = await Promise.all([
    requireUser(),
    getPublicSiteConfig(),
  ]);

  const orders = await db.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      package: { select: { name: true, durationMonths: true } },
      invitation: {
        select: {
          id: true,
          slug: true,
          groomNick: true,
          brideNick: true,
          expiresAt: true,
        },
      },
    },
  });

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-gold">
          Transaksi &amp; Aktivasi
        </p>
        <h1 className="mt-1 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
          Riwayat Pesanan
        </h1>
        <p className="mt-1 text-sm text-charcoal/70">
          Rekening pembayaran resmi:{" "}
          <strong className="font-medium text-charcoal">
            {site.paymentAccounts}
          </strong>
        </p>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="Belum ada pesanan aktivasi"
          description="Selesaikan penyusunan draf undangan Anda terlebih dahulu, lalu ajukan aktivasi paket dari langkah Pengaturan."
          action={
            <Button asChild>
              <Link href="/dashboard">Lihat Undangan Saya</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const couple =
              order.invitation.groomNick && order.invitation.brideNick
                ? `${order.invitation.groomNick} & ${order.invitation.brideNick}`
                : order.invitation.slug;

            const waConfirmUrl = buildWhatsAppUrl(
              `Halo ${site.brandName}, saya sudah melakukan pembayaran untuk Pesanan #${order.id.slice(-8).toUpperCase()} — Paket *${order.package.name}* (${formatRupiah(order.amount)}) pada undangan *${couple}* (/${order.invitation.slug}). Mohon dibantu aktivasinya.`,
              site.waNumber
            );

            return (
              <Card
                key={order.id}
                className="flex flex-col justify-between gap-4 border-gold/25 bg-white/90 p-6 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-charcoal/60">
                      #{order.id.slice(-8).toUpperCase()}
                    </span>
                    <Badge
                      variant={
                        order.status === "PAID"
                          ? "success"
                          : order.status === "CANCELLED"
                            ? "danger"
                            : "warning"
                      }
                    >
                      {order.status === "PAID"
                        ? "Lunas & Aktif"
                        : order.status === "CANCELLED"
                          ? "Dibatalkan"
                          : "Menunggu Pembayaran"}
                    </Badge>
                  </div>
                  <h2 className="font-heading text-2xl font-semibold text-charcoal">
                    Paket {order.package.name} &mdash; {couple}
                  </h2>
                  <p className="text-xs text-charcoal/70">
                    Dibuat {formatIndonesianDate(order.createdAt, false)} &bull;{" "}
                    Nominal:{" "}
                    <strong className="text-charcoal">
                      {formatRupiah(order.amount)}
                    </strong>
                    {order.paidAt
                      ? ` • Lunas pada ${formatIndonesianDate(order.paidAt, false)}`
                      : ""}
                  </p>
                  {order.note ? (
                    <p className="text-xs text-charcoal/65">
                      Catatan admin: {order.note}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {order.status === "PENDING" ? (
                    <Button size="sm" asChild>
                      <a
                        href={waConfirmUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Konfirmasi via WhatsApp
                      </a>
                    </Button>
                  ) : null}
                  <Button variant="outline" size="sm" asChild>
                    <Link
                      href={`/dashboard/undangan/${order.invitation.id}`}
                    >
                      Buka Undangan
                    </Link>
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
