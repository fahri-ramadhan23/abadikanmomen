"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  LogOut,
  PlusCircle,
  Receipt,
  ShieldCheck,
  UserCog,
} from "lucide-react";
import { logoutAction } from "@/server/actions/auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DashboardShellProps {
  user: {
    name: string;
    email: string;
    role: "ADMIN" | "USER";
  };
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Undangan Saya", icon: LayoutGrid, exact: true },
  {
    href: "/dashboard/undangan/baru",
    label: "Buat Undangan",
    icon: PlusCircle,
    exact: false,
  },
  {
    href: "/dashboard/pesanan",
    label: "Riwayat Pesanan",
    icon: Receipt,
    exact: false,
  },
  {
    href: "/dashboard/akun",
    label: "Akun & Sandi",
    icon: UserCog,
    exact: false,
  },
];

export function DashboardShell({ user, children }: DashboardShellProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-ivory">
      <header className="sticky top-0 z-30 border-b border-gold/25 bg-ivory/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="font-heading text-2xl font-semibold text-charcoal"
            >
              Abadikan Momen
            </Link>
            <span className="hidden rounded-full border border-gold/30 bg-sand/60 px-2.5 py-0.5 text-xs text-charcoal/75 sm:inline-block">
              Dasbor Pelanggan
            </span>
          </div>

          <div className="flex items-center gap-3">
            {user.role === "ADMIN" ? (
              <Button variant="outline" size="sm" asChild>
                <Link href="/admin">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Panel Admin</span>
                </Link>
              </Button>
            ) : null}

            <span className="hidden text-xs text-charcoal/70 md:inline">
              {user.name}
            </span>

            <form action={logoutAction}>
              <Button variant="ghost" size="sm" type="submit">
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Keluar</span>
              </Button>
            </form>
          </div>
        </div>

        <div className="border-t border-gold/15 bg-sand/30">
          <nav
            aria-label="Navigasi dasbor"
            className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8"
          >
            {NAV_ITEMS.map((item) => {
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
                      ? "bg-deep-green text-ivory shadow-sm"
                      : "text-charcoal/75 hover:bg-sand/80 hover:text-charcoal"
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
