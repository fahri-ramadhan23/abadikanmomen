"use client";

import { Button } from "@/components/ui/button";

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-red-200 bg-white/80 p-8 text-center">
      <h2 className="font-heading text-3xl font-semibold text-charcoal">
        Data Dasbor Belum Dapat Dimuat
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-charcoal/70">
        Terjadi kendala saat mengambil data akun Anda. Pastikan koneksi basis
        data telah aktif lalu coba kembali.
      </p>
      <div className="mt-5">
        <Button onClick={reset}>Muat Ulang</Button>
      </div>
    </div>
  );
}
