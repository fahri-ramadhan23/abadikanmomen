import type { Metadata } from "next";
import { requireAdmin } from "@/server/auth";
import { db } from "@/server/db";
import { AdminOrdersClient } from "@/components/admin/admin-orders-client";

export const metadata: Metadata = {
  title: "Kelola Pesanan",
};

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const [, { status }] = await Promise.all([requireAdmin(), searchParams]);

  const orders = await db.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, email: true } },
      package: { select: { name: true, durationMonths: true } },
      invitation: { select: { slug: true, status: true, expiresAt: true } },
    },
  });

  return (
    <AdminOrdersClient
      initialStatusFilter={status}
      orders={orders.map((o) => ({
        id: o.id,
        amount: o.amount,
        status: o.status,
        paymentMethod: o.paymentMethod,
        paidAt: o.paidAt ? o.paidAt.toISOString() : null,
        note: o.note,
        createdAt: o.createdAt.toISOString(),
        userName: o.user.name,
        userEmail: o.user.email,
        packageName: o.package.name,
        durationMonths: o.package.durationMonths,
        invitationSlug: o.invitation.slug,
        invitationStatus: o.invitation.status,
        expiresAt: o.invitation.expiresAt
          ? o.invitation.expiresAt.toISOString()
          : null,
      }))}
    />
  );
}
