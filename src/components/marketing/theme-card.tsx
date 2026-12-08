import Image from "next/image";
import Link from "next/link";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { buildWhatsAppUrl } from "@/lib/constants";
import type { PublicThemeView } from "@/server/queries/public";

interface ThemeCardProps {
  theme: PublicThemeView;
  waNumber: string;
}

export function ThemeCard({ theme, waNumber }: ThemeCardProps) {
  const waHref = buildWhatsAppUrl(
    `Halo Abadikan Momen, saya tertarik dengan tema undangan *${theme.name}*. Mohon info pemesanannya.`,
    waNumber
  );

  return (
    <Card className="group flex flex-col overflow-hidden border-gold/25 bg-white/85 transition-shadow hover:shadow-soft">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-sand/50">
        <Image
          src={theme.previewImage}
          alt={`Pratinjau tema undangan ${theme.name}`}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />
        <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
          <Badge variant={theme.isPremium ? "gold" : "default"}>
            {theme.isPremium ? "Koleksi Eksklusif" : "Semua Paket"}
          </Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-heading text-2xl font-semibold text-charcoal">
              {theme.name}
            </h3>
            <span
              aria-hidden="true"
              className="h-3.5 w-3.5 rounded-full border border-charcoal/15"
              style={{ backgroundColor: theme.accentColor }}
            />
          </div>
          <p className="mt-2 text-sm leading-relaxed text-charcoal/70">
            {theme.description}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-2.5">
          <Button variant="primary" size="sm" className="flex-1" asChild>
            <Link href={`/demo/${theme.slug}`}>
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              Lihat Demo
            </Link>
          </Button>
          <Button variant="outline" size="sm" className="flex-1" asChild>
            <a href={waHref} target="_blank" rel="noopener noreferrer">
              Pesan Tema
            </a>
          </Button>
        </div>
      </div>
    </Card>
  );
}
