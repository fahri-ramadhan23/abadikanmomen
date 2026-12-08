"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-xs uppercase tracking-[0.22em] text-gold">
        Kendala Teknis
      </p>
      <h1 className="mt-3 font-heading text-4xl font-semibold text-charcoal">
        Maaf, halaman belum dapat dimuat
      </h1>
      <p className="mt-2 max-w-md text-sm text-charcoal/70">
        Terjadi gangguan sementara saat memproses permintaan Anda. Silakan coba
        muat ulang halaman ini.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button onClick={reset}>Coba Lagi</Button>
        <Button variant="outline" asChild>
          <Link href="/">Kembali ke Beranda</Link>
        </Button>
      </div>
    </main>
  );
}
