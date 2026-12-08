import type { Metadata } from "next";
import { getPublicPackages, getPublicThemes } from "@/server/queries/public";
import { NewInvitationStarter } from "@/components/dashboard/new-invitation-starter";

export const metadata: Metadata = {
  title: "Buat Undangan Baru",
};

export default async function BaruUndanganPage({
  searchParams,
}: {
  searchParams: Promise<{ paket?: string }>;
}) {
  const [{ paket }, themes, packages] = await Promise.all([
    searchParams,
    getPublicThemes(),
    getPublicPackages(),
  ]);

  return (
    <NewInvitationStarter
      themes={themes}
      packages={packages}
      initialPackageSlug={paket}
    />
  );
}
