import { auth } from "@/server/auth";
import { getPublicSiteConfig } from "@/server/queries/public";
import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";
import { FloatingWhatsApp } from "@/components/marketing/floating-whatsapp";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, site] = await Promise.all([auth(), getPublicSiteConfig()]);
  const dashboardHref = session?.user
    ? session.user.role === "ADMIN"
      ? "/admin"
      : "/dashboard"
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <Navbar
        brandName={site.brandName}
        waNumber={site.waNumber}
        dashboardHref={dashboardHref}
      />
      <div className="flex-1">{children}</div>
      <Footer brandName={site.brandName} waNumber={site.waNumber} />
      <FloatingWhatsApp waNumber={site.waNumber} />
    </div>
  );
}
