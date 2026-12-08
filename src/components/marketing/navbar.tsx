"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildWhatsAppUrl } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface NavbarProps {
  brandName: string;
  waNumber: string;
  dashboardHref: string | null;
}

const NAV_LINKS = [
  { href: "/tema", label: "Tema" },
  { href: "/harga", label: "Harga" },
  { href: "/#cara-kerja", label: "Cara Kerja" },
  { href: "/faq", label: "FAQ" },
];

export function Navbar({ brandName, waNumber, dashboardHref }: NavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  const waHref = buildWhatsAppUrl(
    `Halo ${brandName}, saya ingin bertanya mengenai pembuatan undangan pernikahan digital.`,
    waNumber
  );

  return (
    <header className="sticky top-0 z-40 border-b border-gold/20 bg-ivory/90 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="font-heading text-2xl font-semibold tracking-wide text-charcoal sm:text-[1.7rem]"
        >
          {brandName}
        </Link>

        <nav
          aria-label="Menu utama"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-deep-green",
                  isActive ? "text-deep-green" : "text-charcoal/75"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Button variant="ghost" size="sm" asChild>
            <Link href={dashboardHref ?? "/login"}>
              {dashboardHref ? "Dasbor" : "Masuk"}
            </Link>
          </Button>
          <Button variant="primary" size="sm" asChild>
            <a href={waHref} target="_blank" rel="noopener noreferrer">
              Pesan via WhatsApp
            </a>
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="inline-flex items-center justify-center rounded-xl border border-gold/30 p-2 text-charcoal md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-gold/20 bg-ivory px-4 pb-5 pt-3 md:hidden">
          <nav aria-label="Menu seluler" className="flex flex-col space-y-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-charcoal hover:bg-sand/60"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-gold/20 pt-4">
            <Button variant="outline" asChild className="w-full">
              <Link
                href={dashboardHref ?? "/login"}
                onClick={() => setOpen(false)}
              >
                {dashboardHref ? "Buka Dasbor" : "Masuk"}
              </Link>
            </Button>
            <Button variant="primary" asChild className="w-full">
              <a href={waHref} target="_blank" rel="noopener noreferrer">
                Pesan via WhatsApp
              </a>
            </Button>
          </div>
        </div>
      ) : null}
    </header>
  );
}
