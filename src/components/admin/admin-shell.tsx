"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Layers,
  LogOut,
  Package,
  Palette,
  Receipt,
  Users,
} from "lucide-react";
import { logoutAction } from "@/server/actions/auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin", label: "Statistik & Situs", icon: BarChart3, exact: true },
  { href: "/admin/pesanan", label: "Pesanan", icon: Receipt, exact: false },
  { href: "/admin/user", label: "Pengguna", icon: Users, exact: false },
  { href: "/admin/paket", label: "Paket", icon: Package, exact: false },
  { href: "/admin/tema", label: "Tema", icon: Palette, exact: false },
];

export function AdminShell({
  adminName,
  children,
}: {
  adminName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-ivory">
      <header className="sticky top-0 z-30 border-b border-gold/25 bg-charcoal text-ivory">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/admin"
              className="font-heading text-2xl font-semibold text-ivory"
            >
              Abadikan Momen
            </Link>
            <span className="rounded-full border border-gold/50 bg-gold/20 px-2.5 py-0.5 text-xs text-gold">
              Panel Admin
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              className="border-gold/40 text-ivory hover:bg-ivory/10"
              asChild
            >
              <Link href="/dashboard">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Dasbor User</span>
              </Link>
            </Button>
            <span className="hidden text-xs text-ivory/75 md:inline">
              {adminName}
            </span>
            <form action={logoutAction}>
              <Button
                variant="ghost"
                size="sm"
                type="submit"
                className="text-ivory/80 hover:bg-ivory/10 hover:text-ivory"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Keluar</span>
              </Button>
            </form>
          </div>
        </div>

        <div className="border-t border-ivory/10 bg-charcoal/95">
          <nav
            aria-label="Navigasi admin"
            className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8"
          >
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm",
                    active
                      ? "bg-gold text-ivory"
                      : "text-ivory/75 hover:bg-ivory/10 hover:text-ivory"
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
