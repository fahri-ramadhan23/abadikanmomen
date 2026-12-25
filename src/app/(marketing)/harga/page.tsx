import type { Metadata } from "next";
import { Package as PackageIcon } from "lucide-react";
import {
  getPublicPackages,
  getPublicSiteConfig,
} from "@/server/queries/public";
import { PackageCard } from "@/components/marketing/package-card";
import { PriceComparisonTable } from "@/components/marketing/price-comparison-table";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Paket dan Harga",
  description:
    "Pilihan paket undangan pernikahan digital Basic, Premium, dan Exclusive mulai Rp49.000.",
};

export const dynamic = "force-dynamic";

export default async function HargaPage() {
  const [site, packages] = await Promise.all([
    getPublicSiteConfig(),
    getPublicPackages(),
  ]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs uppercase tracking-[0.24em] text-gold">
          Investasi Sekali Bayar
        </p>
        <h1 className="mt-3 font-heading text-4xl font-semibold text-charcoal sm:text-5xl">
          Paket &amp; Harga Undangan
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-charcoal/75 sm:text-base">
          Pilih paket sesuai kebutuhan acara Anda. Anda dapat menyusun draf
          terlebih dahulu secara gratis sebelum melakukan pembayaran aktivasi.
        </p>
      </div>

      <div className="mt-12">
        {packages.length === 0 ? (
          <EmptyState
            icon={PackageIcon}
            title="Daftar paket belum tersedia"
            description="Silakan hubungi admin kami melalui tombol WhatsApp untuk informasi penawaran terbaru."
          />
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard
                key={pkg.id}
                pkg={pkg}
                waNumber={site.waNumber}
              />
            ))}
          </div>
        )}
      </div>

      <div className="mt-14">
        <PriceComparisonTable />
      </div>

      <Card className="mx-auto mt-10 max-w-4xl border-gold/25 bg-sand/40 p-6 sm:p-8">
        <h2 className="font-heading text-2xl font-semibold text-charcoal">
          Informasi Pembayaran &amp; Aktivasi
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-charcoal/75">
          Pembayaran dilakukan melalui transfer manual ke rekening resmi{" "}
          <strong className="font-medium text-charcoal">
            {site.paymentAccounts}
          </strong>
          . Setelah konfirmasi dikirim melalui WhatsApp, tim kami akan
          mengaktifkan tautan undangan Anda tanpa watermark pratinjau.
        </p>
      </Card>
    </main>
  );
}
