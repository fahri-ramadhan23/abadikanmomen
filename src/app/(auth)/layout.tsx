import { FloatingWhatsApp } from "@/components/marketing/floating-whatsapp";
import { getPublicSiteConfig } from "@/server/queries/public";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const site = await getPublicSiteConfig();

  return (
    <>
      {children}
      <FloatingWhatsApp waNumber={site.waNumber} />
    </>
  );
}
