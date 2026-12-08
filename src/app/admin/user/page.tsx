import type { Metadata } from "next";
import { requireAdmin } from "@/server/auth";
import { db } from "@/server/db";
import { AdminUsersClient } from "@/components/admin/admin-users-client";

export const metadata: Metadata = {
  title: "Kelola Pengguna",
};

export default async function AdminUsersPage() {
  const admin = await requireAdmin();

  const users = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      invitations: {
        select: { id: true, slug: true, status: true },
        orderBy: { createdAt: "desc" },
      },
      _count: {
        select: {
          invitations: true,
          orders: true,
        },
      },
    },
  });

  return (
    <AdminUsersClient
      currentAdminId={admin.id}
      users={users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        isActive: u.isActive,
        createdAt: u.createdAt.toISOString(),
        invitationCount: u._count.invitations,
        orderCount: u._count.orders,
        invitations: u.invitations,
      }))}
    />
  );
}
