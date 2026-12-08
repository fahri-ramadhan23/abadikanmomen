import type { Metadata } from "next";
import { requireAdmin } from "@/server/auth";
import { db } from "@/server/db";
import { AdminPackagesClient } from "@/components/admin/admin-packages-client";

export const metadata: Metadata = {
  title: "Kelola Paket",
};

export default async function AdminPackagesPage() {
  await requireAdmin();

  const packages = await db.package.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return <AdminPackagesClient packages={packages} />;
}
