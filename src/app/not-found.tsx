import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-[75vh] flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-xs uppercase tracking-[0.25em] text-gold">404</p>
      <h1 className="mt-3 font-heading text-4xl font-semibold text-charcoal sm:text-5xl">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-3 max-w-md text-sm text-charcoal/70">
        Tautan yang Anda tuju mungkin telah berubah, belum dipublikasikan, atau
        masa aktifnya sudah selesai.
      </p>
      <div className="mt-7">
        <Button asChild>
          <Link href="/">Kembali ke Beranda</Link>
        </Button>
      </div>
    </main>
  );
}
