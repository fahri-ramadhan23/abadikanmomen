"use client";

import Link from "next/link";
import {
  Calendar,
  Copy,
  ExternalLink,
  MessageSquareText,
  Pencil,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { formatIndonesianDate } from "@/lib/utils";

export interface DashboardInvitationItem {
  id: string;
  slug: string;
  status: "DRAFT" | "MENUNGGU_PEMBAYARAN" | "AKTIF" | "KEDALUWARSA";
  groomNick: string;
  brideNick: string;
  groomName: string;
  brideName: string;
  themeName: string;
  packageName: string | null;
  primaryEventDate: string | null;
  guestCount: number;
  rsvpCount: number;
  expiresAt: string | null;
}

const STATUS_META: Record<
  DashboardInvitationItem["status"],
  {
    label: string;
    variant: "default" | "warning" | "success" | "danger" | "muted";
  }
> = {
  DRAFT: { label: "Draf", variant: "muted" },
  MENUNGGU_PEMBAYARAN: { label: "Menunggu Pembayaran", variant: "warning" },
  AKTIF: { label: "Aktif", variant: "success" },
  KEDALUWARSA: { label: "Kedaluwarsa", variant: "danger" },
};

export function InvitationCard({
  item,
  siteUrl,
}: {
  item: DashboardInvitationItem;
  siteUrl: string;
}) {
  const { toast } = useToast();
  const meta = STATUS_META[item.status];

  const coupleTitle =
    item.groomNick && item.brideNick
      ? `${item.groomNick} & ${item.brideNick}`
      : item.groomName && item.brideName
        ? `${item.groomName} & ${item.brideName}`
        : "Draf Undangan Baru";

  const publicUrl = `${siteUrl.replace(/\/$/, "")}/${item.slug}`;
  const viewHref =
    item.status === "AKTIF" ? `/${item.slug}` : `/${item.slug}?preview=1`;

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      toast({
        title: "Tautan undangan disalin",
        description: publicUrl,
        variant: "success",
      });
    } catch {
      toast({
        title: "Gagal menyalin otomatis",
        description: publicUrl,
        variant: "error",
      });
    }
  }

  return (
    <Card className="flex flex-col justify-between border-gold/25 bg-white/90 p-6">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-xs text-charcoal/60">
              Tema {item.themeName}
              {item.packageName ? ` • Paket ${item.packageName}` : ""}
            </p>
            <h3 className="mt-1 font-heading text-3xl font-semibold text-charcoal">
              {coupleTitle}
            </h3>
          </div>
          <Badge variant={meta.variant}>{meta.label}</Badge>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-charcoal/70">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            {item.primaryEventDate
              ? formatIndonesianDate(item.primaryEventDate)
              : "Tanggal belum diatur"}
          </span>
          <span>{item.guestCount} Tamu terdaftar</span>
          <span>{item.rsvpCount} Konfirmasi RSVP</span>
        </div>

        <p className="mt-3 truncate rounded-lg bg-sand/50 px-3 py-1.5 font-mono text-xs text-charcoal/75">
          /{item.slug}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2.5 border-t border-gold/20 pt-4 sm:flex sm:flex-wrap">
        <Button size="sm" variant="primary" asChild>
          <Link href={`/dashboard/undangan/${item.id}`}>
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            Edit
          </Link>
        </Button>

        <Button size="sm" variant="outline" asChild>
          <Link href={viewHref} target="_blank">
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            {item.status === "AKTIF" ? "Lihat" : "Preview"}
          </Link>
        </Button>

        <Button size="sm" variant="secondary" type="button" onClick={handleCopyLink}>
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          Salin Link
        </Button>

        <Button size="sm" variant="outline" asChild>
          <Link href={`/dashboard/undangan/${item.id}/tamu`}>
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            Kelola Tamu
          </Link>
        </Button>

        <Button size="sm" variant="ghost" asChild>
          <Link href={`/dashboard/undangan/${item.id}/rsvp`}>
            <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
            RSVP &amp; Ucapan
          </Link>
        </Button>
      </div>
    </Card>
  );
}
