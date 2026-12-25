import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { buildWhatsAppUrl } from "@/lib/constants";
import { formatRupiah, cn } from "@/lib/utils";
import type { PublicPackageView } from "@/server/queries/public";

interface PackageCardProps {
  pkg: PublicPackageView;
  waNumber: string;
}

export function PackageCard({ pkg, waNumber }: PackageCardProps) {
  const waHref = buildWhatsAppUrl(
    `Halo Abadikan Momen, saya ingin memesan paket undangan digital *${pkg.name}* (${formatRupiah(pkg.price)}). Mohon panduannya.`,
    waNumber
  );

  return (
    <Card
      className={cn(
        "relative flex flex-col justify-between p-6 sm:p-8",
        pkg.isPopular
          ? "border-gold bg-white shadow-soft ring-1 ring-gold/35"
          : "border-gold/25 bg-white/80"
      )}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-heading text-3xl font-semibold text-charcoal">
            {pkg.name}
          </h3>
          {pkg.isPopular ? (
            <Badge variant="gold">Pilihan Favorit</Badge>
          ) : null}
        </div>

        <p className="mt-2 text-sm text-charcoal/70">{pkg.description}</p>

        <div className="mt-6 border-b border-gold/20 pb-6">
          <div className="flex items-center gap-2">
            <span className="text-xs text-charcoal/45 line-through">
              {formatRupiah(Math.round(pkg.price * 2.1))}
            </span>
            <span className="rounded-full bg-deep-green/10 px-2 py-0.5 text-[11px] font-medium text-deep-green">
              Hemat Lebih dari 50%
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-heading text-4xl font-semibold text-charcoal sm:text-5xl">
              {formatRupiah(pkg.price)}
            </span>
            <span className="text-xs text-charcoal/60">
              / {pkg.durationMonths} bulan aktif
            </span>
          </div>
        </div>

        <ul className="mt-6 space-y-3 text-sm text-charcoal/85">
          {pkg.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5">
              <Check
                className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                aria-hidden="true"
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 space-y-2.5">
        <Button
          variant={pkg.isPopular ? "primary" : "outline"}
          className="w-full"
          asChild
        >
          <a href={waHref} target="_blank" rel="noopener noreferrer">
            Pesan via WhatsApp
          </a>
        </Button>
        <Button variant="ghost" size="sm" className="w-full" asChild>
          <Link href={`/register?paket=${encodeURIComponent(pkg.slug)}`}>
            Coba Buat Draf Dulu
          </Link>
        </Button>
      </div>
    </Card>
  );
}
