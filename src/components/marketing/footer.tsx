import Link from "next/link";
import {
  DEFAULT_WA_DISPLAY,
  SITE_DOMAIN,
  SITE_TAGLINE,
  buildWhatsAppUrl,
} from "@/lib/constants";

interface FooterProps {
  brandName: string;
  waNumber: string;
}

export function Footer({ brandName, waNumber }: FooterProps) {
  const waHref = buildWhatsAppUrl(
    `Halo ${brandName}, saya membutuhkan informasi mengenai layanan undangan digital.`,
    waNumber
  );

  return (
    <footer className="border-t border-gold/25 bg-sand/45 text-charcoal">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-heading text-2xl font-semibold text-charcoal">
              {brandName}
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-charcoal/75">
              {SITE_TAGLINE}
            </p>
            <p className="mt-4 text-xs text-charcoal/60">{SITE_DOMAIN}</p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              Navigasi
            </p>
            <ul className="mt-3 space-y-2.5 text-sm text-charcoal/80">
              <li>
                <Link href="/tema" className="hover:text-deep-green">
                  Katalog Tema
                </Link>
              </li>
              <li>
                <Link href="/harga" className="hover:text-deep-green">
                  Paket &amp; Harga
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-deep-green">
                  Pertanyaan Umum
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-deep-green">
                  Masuk Akun
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              Layanan Pelanggan
            </p>
            <p className="mt-3 text-sm text-charcoal/75">
              Butuh bantuan memilih paket atau memindahkan daftar tamu? Hubungi
              tim kami melalui WhatsApp.
            </p>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-sm font-medium text-deep-green underline decoration-gold/70 underline-offset-4 hover:text-charcoal"
            >
              WhatsApp: {DEFAULT_WA_DISPLAY}
            </a>
          </div>
        </div>

        <div className="mt-10 border-t border-gold/20 pt-6 text-center text-xs text-charcoal/60 sm:flex sm:items-center sm:justify-between sm:text-left">
          <p>
            &copy; {new Date().getFullYear()} {brandName}. Seluruh hak cipta
            dilindungi.
          </p>
          <p className="mt-2 sm:mt-0">
            Dirancang khusus untuk pasangan calon pengantin di Indonesia.
          </p>
        </div>
      </div>
    </footer>
  );
}
