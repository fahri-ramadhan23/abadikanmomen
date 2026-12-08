import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/server/auth";
import { db } from "@/server/db";
import { getPublicSiteConfig } from "@/server/queries/public";
import { formatRupiah } from "@/lib/utils";
import { Card, Badge } from "@/components/ui/card";
import { SiteSettingsForm } from "@/components/admin/site-settings-form";

export const metadata: Metadata = {
  title: "Statistik Admin",
};

interface MonthlyPoint {
  key: string;
  label: string;
  revenue: number;
  count: number;
}

function buildLastSixMonths(
  paidOrders: Array<{ amount: number; paidAt: Date | null; createdAt: Date }>
): MonthlyPoint[] {
  const now = new Date();
  const points: MonthlyPoint[] = [];

  for (let offset = 5; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = new Intl.DateTimeFormat("id-ID", {
      month: "short",
      year: "2-digit",
    }).format(d);
    points.push({ key, label, revenue: 0, count: 0 });
  }

  const map = new Map(points.map((p) => [p.key, p]));

  for (const order of paidOrders) {
    const dt = order.paidAt ?? order.createdAt;
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
    const bucket = map.get(key);
    if (bucket) {
      bucket.revenue += order.amount;
      bucket.count += 1;
    }
  }

  return points;
}

export default async function AdminDashboardPage() {
  await requireAdmin();

  const [
    site,
    userCount,
    invitationCount,
    activeInvitationCount,
    totalOrderCount,
    pendingOrderCount,
    paidOrders,
  ] = await Promise.all([
    getPublicSiteConfig(),
    db.user.count(),
    db.invitation.count(),
    db.invitation.count({ where: { status: "AKTIF" } }),
    db.order.count(),
    db.order.count({ where: { status: "PENDING" } }),
    db.order.findMany({
      where: { status: "PAID" },
      select: { amount: true, paidAt: true, createdAt: true },
    }),
  ]);

  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.amount, 0);
  const monthlySeries = buildLastSixMonths(paidOrders);
  const maxMonthlyRevenue = Math.max(
    1,
    ...monthlySeries.map((m) => m.revenue)
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-gold">
            Ringkasan Operasional
          </p>
          <h1 className="mt-1 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
            Statistik Platform
          </h1>
        </div>
        {pendingOrderCount > 0 ? (
          <Link href="/admin/pesanan?status=PENDING">
            <Badge variant="warning" className="px-3.5 py-1.5 text-xs">
              {pendingOrderCount} Pesanan Menunggu Verifikasi &rarr;
            </Badge>
          </Link>
        ) : null}
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-gold/25 bg-white/90 p-5">
          <p className="text-xs text-charcoal/60">Total Pengguna</p>
          <p className="mt-1 font-heading text-3xl font-semibold text-charcoal">
            {userCount}
          </p>
        </Card>
        <Card className="border-gold/25 bg-white/90 p-5">
          <p className="text-xs text-charcoal/60">Total Undangan</p>
          <p className="mt-1 font-heading text-3xl font-semibold text-charcoal">
            {invitationCount}{" "}
            <span className="text-xs font-normal text-deep-green">
              ({activeInvitationCount} aktif)
            </span>
          </p>
        </Card>
        <Card className="border-gold/25 bg-white/90 p-5">
          <p className="text-xs text-charcoal/60">Total Pesanan</p>
          <p className="mt-1 font-heading text-3xl font-semibold text-charcoal">
            {totalOrderCount}{" "}
            <span className="text-xs font-normal text-charcoal/60">
              ({paidOrders.length} lunas)
            </span>
          </p>
        </Card>
        <Card className="border-gold/25 bg-white/90 p-5">
          <p className="text-xs text-charcoal/60">Total Pendapatan</p>
          <p className="mt-1 font-heading text-3xl font-semibold text-deep-green">
            {formatRupiah(totalRevenue)}
          </p>
        </Card>
      </div>

      {/* Simple 6-Month Revenue Bar Chart */}
      <Card className="border-gold/25 bg-white/90 p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-heading text-2xl font-semibold text-charcoal">
              Pendapatan 6 Bulan Terakhir
            </h2>
            <p className="text-xs text-charcoal/65">
              Berdasarkan pesanan berstatus lunas per bulan.
            </p>
          </div>
        </div>

        <div
          role="img"
          aria-label="Grafik batang pendapatan bulanan selama 6 bulan terakhir"
          className="mt-8 grid h-52 grid-cols-6 items-end gap-3 border-b border-gold/25 pb-3 sm:gap-6"
        >
          {monthlySeries.map((point) => {
            const heightPct =
              point.revenue > 0
                ? Math.max(10, Math.round((point.revenue / maxMonthlyRevenue) * 100))
                : 4;
            return (
              <div
                key={point.key}
                className="flex h-full flex-col items-center justify-end gap-2"
              >
                <span className="text-center text-[11px] font-medium text-charcoal/75">
                  {point.revenue > 0 ? formatRupiah(point.revenue) : "Rp0"}
                </span>
                <div
                  className="w-full max-w-[54px] rounded-t-xl bg-deep-green transition-all"
                  style={{
                    height: `${heightPct}%`,
                    opacity: point.revenue > 0 ? 1 : 0.2,
                  }}
                />
              </div>
            );
          })}
        </div>

        <div className="mt-3 grid grid-cols-6 gap-3 text-center text-xs text-charcoal/70 sm:gap-6">
          {monthlySeries.map((point) => (
            <div key={point.key}>
              <p className="font-medium text-charcoal">{point.label}</p>
              <p className="text-[11px] text-charcoal/55">
                {point.count} transaksi
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Site Settings */}
      <SiteSettingsForm
        initialBrandName={site.brandName}
        initialWaNumber={site.waNumber}
        initialPaymentAccounts={site.paymentAccounts}
      />
    </div>
  );
}
