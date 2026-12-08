"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, ExternalLink, Receipt, XCircle } from "lucide-react";
import {
  cancelOrderAction,
  markOrderPaidAction,
} from "@/server/actions/admin";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge, Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { cn, formatIndonesianDate, formatRupiah } from "@/lib/utils";

export interface AdminOrderRow {
  id: string;
  amount: number;
  status: "PENDING" | "PAID" | "CANCELLED";
  paymentMethod: string | null;
  paidAt: string | null;
  note: string | null;
  createdAt: string;
  userName: string;
  userEmail: string;
  packageName: string;
  durationMonths: number;
  invitationSlug: string;
  invitationStatus: string;
  expiresAt: string | null;
}

export function AdminOrdersClient({
  orders,
  initialStatusFilter,
}: {
  orders: AdminOrderRow[];
  initialStatusFilter?: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [filter, setFilter] = React.useState<
    "ALL" | "PENDING" | "PAID" | "CANCELLED"
  >(
    initialStatusFilter === "PENDING" ||
      initialStatusFilter === "PAID" ||
      initialStatusFilter === "CANCELLED"
      ? initialStatusFilter
      : "ALL"
  );

  const [payTarget, setPayTarget] = React.useState<AdminOrderRow | null>(null);
  const [paymentMethod, setPaymentMethod] = React.useState("Transfer SeaBank");
  const [note, setNote] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const filtered =
    filter === "ALL" ? orders : orders.filter((o) => o.status === filter);

  async function handleConfirmPaid(e: React.FormEvent) {
    e.preventDefault();
    if (!payTarget) return;

    setSubmitting(true);
    const res = await markOrderPaidAction({
      orderId: payTarget.id,
      paymentMethod,
      note,
    });
    setSubmitting(false);

    if (!res.ok) {
      toast({
        title: "Verifikasi gagal",
        description: res.error,
        variant: "error",
      });
      return;
    }

    toast({
      title: "Pesanan ditandai lunas",
      description: `Undangan /${payTarget.invitationSlug} kini AKTIF selama ${payTarget.durationMonths} bulan.`,
      variant: "success",
    });
    setPayTarget(null);
    setNote("");
    router.refresh();
  }

  async function handleCancelOrder(orderId: string) {
    const res = await cancelOrderAction({
      orderId,
      note: "Dibatalkan oleh admin",
    });
    if (res.ok) {
      toast({ title: "Pesanan dibatalkan", variant: "info" });
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-gold">
            Verifikasi Pembayaran Manual
          </p>
          <h1 className="mt-1 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
            Daftar Pesanan ({filtered.length})
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-gold/25 bg-white p-1.5">
          {(
            [
              ["ALL", "Semua"],
              ["PENDING", "Menunggu"],
              ["PAID", "Lunas"],
              ["CANCELLED", "Batal"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={cn(
                "rounded-xl px-3 py-1.5 text-xs font-medium transition-colors",
                filter === key
                  ? "bg-deep-green text-ivory"
                  : "text-charcoal/70 hover:bg-sand/60"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="Belum ada pesanan pada kategori ini"
          description="Pesanan aktivasi yang diajukan pelanggan dari dasbor akan tercatat di sini."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <Card
              key={order.id}
              className="flex flex-col justify-between gap-4 border-gold/25 bg-white/90 p-6 lg:flex-row lg:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-charcoal/60">
                    #{order.id.slice(-8).toUpperCase()}
                  </span>
                  <Badge
                    variant={
                      order.status === "PAID"
                        ? "success"
                        : order.status === "CANCELLED"
                          ? "danger"
                          : "warning"
                    }
                  >
                    {order.status === "PAID"
                      ? "Lunas"
                      : order.status === "CANCELLED"
                        ? "Dibatalkan"
                        : "Menunggu Pembayaran"}
                  </Badge>
                  <Badge variant="default">
                    Undangan: {order.invitationStatus}
                  </Badge>
                </div>

                <h2 className="font-heading text-2xl font-semibold text-charcoal">
                  Paket {order.packageName} &mdash;{" "}
                  {formatRupiah(order.amount)}
                </h2>

                <p className="text-xs text-charcoal/75">
                  Pemesan: <strong>{order.userName}</strong> ({order.userEmail})
                  &bull; Slug:{" "}
                  <Link
                    href={`/${order.invitationSlug}?preview=1`}
                    target="_blank"
                    className="font-mono text-deep-green underline"
                  >
                    /{order.invitationSlug}
                  </Link>
                </p>

                <p className="text-xs text-charcoal/60">
                  Dibuat {formatIndonesianDate(order.createdAt, false)}
                  {order.paidAt
                    ? ` • Lunas ${formatIndonesianDate(order.paidAt, false)} (${order.paymentMethod ?? "-"})`
                    : ""}
                  {order.expiresAt
                    ? ` • Aktif s.d. ${formatIndonesianDate(order.expiresAt, false)}`
                    : ""}
                </p>

                {order.note ? (
                  <p className="text-xs italic text-charcoal/65">
                    Catatan: {order.note}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Button variant="outline" size="sm" asChild>
                  <Link
                    href={`/${order.invitationSlug}?preview=1`}
                    target="_blank"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Lihat Undangan
                  </Link>
                </Button>

                {order.status === "PENDING" ? (
                  <>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setPayTarget(order);
                        setPaymentMethod("Transfer SeaBank");
                        setNote("");
                      }}
                    >
                      <CheckCircle2
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      Tandai Lunas
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => void handleCancelOrder(order.id)}
                    >
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Batalkan
                    </Button>
                  </>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Mark Paid Modal */}
      <Modal
        open={Boolean(payTarget)}
        onOpenChange={(open) => !open && setPayTarget(null)}
        title="Verifikasi Pembayaran Lunas"
        description={
          payTarget
            ? `Mengaktifkan /${payTarget.invitationSlug} selama ${payTarget.durationMonths} bulan sesuai Paket ${payTarget.packageName}.`
            : ""
        }
      >
        <form onSubmit={handleConfirmPaid} className="space-y-4">
          <div>
            <Label htmlFor="pay-method">Metode Pembayaran</Label>
            <Input
              id="pay-method"
              required
              placeholder="Contoh: Transfer BCA / Mandiri / QRIS"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="pay-note">Catatan Admin (Opsional)</Label>
            <Textarea
              id="pay-note"
              rows={2}
              placeholder="Contoh: Bukti transfer via WA terverifikasi"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2.5">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setPayTarget(null)}
            >
              Batal
            </Button>
            <Button type="submit" isLoading={submitting}>
              Konfirmasi Lunas &amp; Aktifkan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
