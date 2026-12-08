import type { Metadata } from "next";
import { requireAdmin } from "@/server/auth";
import { db } from "@/server/db";
import { AdminThemesClient } from "@/components/admin/admin-themes-client";

export const metadata: Metadata = {
  title: "Kelola Tema",
};

export default async function AdminThemesPage() {
  await requireAdmin();

  const themes = await db.theme.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      _count: {
        select: { invitations: true },
      },
    },
  });

  return (
    <AdminThemesClient
      themes={themes.map((t) => ({
        id: t.id,
        slug: t.slug,
        name: t.name,
        description: t.description,
        previewImage: t.previewImage,
        accentColor: t.accentColor,
        isPremium: t.isPremium,
        isActive: t.isActive,
        sortOrder: t.sortOrder,
        invitationCount: t._count.invitations,
      }))}
    />
  );
}
