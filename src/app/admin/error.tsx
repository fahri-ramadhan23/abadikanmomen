"use client";

import { Button } from "@/components/ui/button";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-red-200 bg-white/85 p-8 text-center">
      <h2 className="font-heading text-3xl font-semibold text-charcoal">
        Gagal Memuat Data Panel Admin
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-charcoal/70">
        Periksa sambungan basis data PostgreSQL Anda lalu muat ulang halaman ini.
      </p>
      <div className="mt-5">
        <Button onClick={reset}>Coba Lagi</Button>
      </div>
    </div>
  );
}
