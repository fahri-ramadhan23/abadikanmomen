import { Check, Minus } from "lucide-react";
import { Card } from "@/components/ui/card";

const COMPARISON_ROWS = [
  {
    feature: "Biaya Pembuatan Undangan",
    ours: "Rp49.000 – Rp149.000",
    otherDigital: "Rp135.000 – Rp275.000",
    printed: "Rp1.500.000 – Rp4.000.000+",
  },
  {
    feature: "16 Desain Adat Nusantara & Modern",
    ours: true,
    otherDigital: "Terbatas / Sering Tambah Biaya",
    printed: false,
  },
  {
    feature: "Bebas Ganti 14 Palet Warna Kustom",
    ours: true,
    otherDigital: false,
    printed: false,
  },
  {
    feature: "3 Mini-Game Tamu + Papan Skor",
    ours: true,
    otherDigital: false,
    printed: false,
  },
  {
    feature: "Kartu Pas QR Check-in Meja Tamu",
    ours: true,
    otherDigital: "Hanya di Paket Mahal (>Rp250rb)",
    printed: false,
  },
  {
    feature: "Kirim Nama Tamu Tanpa Batas ke WA",
    ours: true,
    otherDigital: true,
    printed: false,
  },
  {
    feature: "Revisi Jadwal & Lokasi Kapan Saja",
    ours: true,
    otherDigital: "Sebagian Dibatasi Revisi",
    printed: false,
  },
] as const;

function renderCell(val: boolean | string, highlight = false) {
  if (val === true) {
    return (
      <span className="inline-flex items-center gap-1.5 font-medium text-deep-green">
        <Check className="h-4 w-4 text-gold" aria-hidden="true" />
        Termasuk
      </span>
    );
  }
  if (val === false) {
    return (
      <span className="inline-flex items-center gap-1 text-charcoal/45">
        <Minus className="h-4 w-4" aria-hidden="true" />
        Tidak Ada
      </span>
    );
  }
  return (
    <span className={highlight ? "font-semibold text-deep-green" : "text-charcoal/70"}>
      {val}
    </span>
  );
}

export function PriceComparisonTable() {
  return (
    <Card className="overflow-hidden border-gold/30 bg-white/90">
      <div className="border-b border-gold/20 bg-sand/45 px-6 py-5">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          Perbandingan Transparan
        </p>
        <h3 className="mt-1 font-heading text-2xl font-semibold text-charcoal sm:text-3xl">
          Mengapa Lebih Hemat Memesan di Abadikan Momen?
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-gold/20 bg-ivory text-charcoal">
              <th className="px-6 py-4 font-medium">Keunggulan &amp; Fitur</th>
              <th className="bg-deep-green/8 px-6 py-4 font-heading text-lg font-semibold text-deep-green">
                Abadikan Momen
              </th>
              <th className="px-6 py-4 font-medium text-charcoal/70">
                Platform Digital Lain
              </th>
              <th className="px-6 py-4 font-medium text-charcoal/70">
                Cetak Kertas Fisik
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gold/15">
            {COMPARISON_ROWS.map((row) => (
              <tr key={row.feature} className="hover:bg-ivory/60">
                <td className="px-6 py-3.5 font-medium text-charcoal">
                  {row.feature}
                </td>
                <td className="bg-deep-green/5 px-6 py-3.5">
                  {renderCell(row.ours, true)}
                </td>
                <td className="px-6 py-3.5">{renderCell(row.otherDigital)}</td>
                <td className="px-6 py-3.5">{renderCell(row.printed)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
