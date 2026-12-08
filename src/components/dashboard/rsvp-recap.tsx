"use client";

import * as React from "react";
import Link from "next/link";
import { Download, MessageSquareHeart, Trash2, Users } from "lucide-react";
import { deleteWishByOwnerAction } from "@/server/actions/guests";
import { buildCsvString } from "@/lib/csv";
import { formatIndonesianDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";

interface RsvpRecord {
  id: string;
  guestName: string;
  status: "HADIR" | "TIDAK_HADIR";
  guestCount: number;
  createdAt: string;
}

interface WishRecord {
  id: string;
  name: string;
  message: string;
  createdAt: string;
}

export function RsvpRecapClient({
  invitationId,
  slug,
  coupleLabel,
  rsvps,
  initialWishes,
}: {
  invitationId: string;
  slug: string;
  coupleLabel: string;
  rsvps: RsvpRecord[];
  initialWishes: WishRecord[];
}) {
  const { toast } = useToast();
  const [wishes, setWishes] = React.useState(initialWishes);

  const attendingRows = rsvps.filter((r) => r.status === "HADIR");
  const notAttendingRows = rsvps.filter((r) => r.status === "TIDAK_HADIR");
  const totalHeadcount = attendingRows.reduce(
    (sum, item) => sum + item.guestCount,
    0
  );

  function triggerCsvDownload(filename: string, csvText: string) {
    const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportRsvpCsv() {
    const csv = buildCsvString(
      ["Nama Tamu", "Status Kehadiran", "Jumlah Tamu", "Waktu Konfirmasi"],
      rsvps.map((r) => [
        r.guestName,
        r.status === "HADIR" ? "Hadir" : "Tidak Hadir",
        r.guestCount,
        formatIndonesianDate(r.createdAt, false),
      ])
    );
    triggerCsvDownload(`rekap-rsvp-${slug}.csv`, csv);
  }

  function exportWishesCsv() {
    const csv = buildCsvString(
      ["Nama Pengirim", "Ucapan & Doa", "Tanggal"],
      wishes.map((w) => [
        w.name,
        w.message,
        formatIndonesianDate(w.createdAt, false),
      ])
    );
    triggerCsvDownload(`ucapan-doa-${slug}.csv`, csv);
  }

  async function handleDeleteWish(wishId: string) {
    const res = await deleteWishByOwnerAction(invitationId, wishId);
    if (res.ok) {
      setWishes((prev) => prev.filter((w) => w.id !== wishId));
      toast({ title: "Ucapan dihapus", variant: "info" });
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs text-charcoal/65">
            <Link href="/dashboard" className="hover:text-deep-green">
              &larr; Dasbor
            </Link>
            <span>/</span>
            <Link
              href={`/dashboard/undangan/${invitationId}/tamu`}
              className="hover:text-deep-green"
            >
              Kelola Tamu
            </Link>
          </div>
          <h1 className="mt-1 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
            Rekap RSVP &amp; Ucapan &mdash; {coupleLabel}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={rsvps.length === 0}
            onClick={exportRsvpCsv}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Ekspor CSV RSVP
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={wishes.length === 0}
            onClick={exportWishesCsv}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Ekspor CSV Ucapan
          </Button>
        </div>
      </div>

      {/* Stat Summary */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="border-gold/25 bg-white/90 p-5">
          <p className="text-xs text-charcoal/60">Konfirmasi Hadir</p>
          <p className="mt-1 font-heading text-3xl font-semibold text-deep-green">
            {attendingRows.length}
          </p>
        </Card>
        <Card className="border-gold/25 bg-white/90 p-5">
          <p className="text-xs text-charcoal/60">Berhalangan Hadir</p>
          <p className="mt-1 font-heading text-3xl font-semibold text-charcoal">
            {notAttendingRows.length}
          </p>
        </Card>
        <Card className="border-gold/25 bg-white/90 p-5">
          <p className="text-xs text-charcoal/60">Perkiraan Jumlah Kursi/Tamu</p>
          <p className="mt-1 font-heading text-3xl font-semibold text-charcoal">
            {totalHeadcount} <span className="text-sm font-normal">orang</span>
          </p>
        </Card>
        <Card className="border-gold/25 bg-white/90 p-5">
          <p className="text-xs text-charcoal/60">Ucapan &amp; Doa Masuk</p>
          <p className="mt-1 font-heading text-3xl font-semibold text-charcoal">
            {wishes.length}
          </p>
        </Card>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* RSVP Table */}
        <Card className="border-gold/25 bg-white/90 p-6">
          <h2 className="font-heading text-2xl font-semibold text-charcoal">
            Daftar Konfirmasi Kehadiran
          </h2>
          <div className="mt-4">
            {rsvps.length === 0 ? (
              <EmptyState
                icon={Users}
                title="Belum ada konfirmasi RSVP"
                description="Konfirmasi kehadiran tamu dari halaman undangan akan tampil otomatis di sini."
              />
            ) : (
              <div className="space-y-3">
                {rsvps.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-gold/20 bg-ivory/70 px-4 py-3"
                  >
                    <div>
                      <p className="font-heading text-xl font-semibold text-charcoal">
                        {r.guestName}
                      </p>
                      <p className="text-xs text-charcoal/60">
                        {formatIndonesianDate(r.createdAt, false)}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge
                        variant={r.status === "HADIR" ? "success" : "muted"}
                      >
                        {r.status === "HADIR"
                          ? `Hadir (${r.guestCount} orang)`
                          : "Berhalangan"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Wishes List */}
        <Card className="border-gold/25 bg-white/90 p-6">
          <h2 className="font-heading text-2xl font-semibold text-charcoal">
            Buku Ucapan &amp; Doa
          </h2>
          <div className="mt-4">
            {wishes.length === 0 ? (
              <EmptyState
                icon={MessageSquareHeart}
                title="Belum ada ucapan masuk"
                description="Doa dan ucapan tulus yang ditulis kerabat akan tersimpan rapi di halaman ini."
              />
            ) : (
              <div className="space-y-3">
                {wishes.map((w) => (
                  <div
                    key={w.id}
                    className="rounded-xl border border-gold/20 bg-ivory/70 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-heading text-xl font-semibold text-charcoal">
                          {w.name}
                        </p>
                        <p className="text-[11px] text-charcoal/55">
                          {formatIndonesianDate(w.createdAt, false)}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Hapus ucapan dari ${w.name}`}
                        onClick={() => void handleDeleteWish(w.id)}
                        className="rounded-lg p-1.5 text-charcoal/45 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-charcoal/80">
                      {w.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
