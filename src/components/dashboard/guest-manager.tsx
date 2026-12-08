"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  Plus,
  Send,
  Trash2,
  Users,
} from "lucide-react";
import { guestSchema } from "@/lib/validations";
import {
  addGuestAction,
  deleteGuestAction,
  importGuestsCsvAction,
  markGuestSentAction,
} from "@/server/actions/guests";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge, Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { normalizeWaPhone } from "@/lib/constants";
import { formatIndonesianDate } from "@/lib/utils";

export interface GuestItemView {
  id: string;
  name: string;
  phone: string;
  sentAt: string | null;
}

type GuestFormValues = z.infer<typeof guestSchema>;

const DEFAULT_WA_TEMPLATE = `Kepada Yth.
*{nama}*

Tanpa mengurangi rasa hormat, melalui pesan ini kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir serta memberikan doa restu pada acara pernikahan kami:

*{mempelai}*

Informasi lengkap mengenai waktu, lokasi acara, serta konfirmasi kehadiran dapat diakses melalui tautan undangan berikut:
{link}

Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir. Terima kasih.`;

export function buildPersonalInvitationLink(
  siteUrl: string,
  slug: string,
  guestName: string
): string {
  const base = `${siteUrl.replace(/\/$/, "")}/${slug}`;
  const params = new URLSearchParams({ to: guestName });
  return `${base}?${params.toString()}`;
}

export function GuestManager({
  invitationId,
  slug,
  coupleLabel,
  siteUrl,
  initialGuests,
}: {
  invitationId: string;
  slug: string;
  coupleLabel: string;
  siteUrl: string;
  initialGuests: GuestItemView[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [guests, setGuests] = React.useState<GuestItemView[]>(initialGuests);
  const [template, setTemplate] = React.useState(DEFAULT_WA_TEMPLATE);
  const [search, setSearch] = React.useState("");
  const [importing, setImporting] = React.useState(false);
  const csvInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setGuests(initialGuests);
  }, [initialGuests]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<GuestFormValues>({
    resolver: zodResolver(guestSchema),
    defaultValues: { name: "", phone: "" },
  });

  async function onAddGuest(values: GuestFormValues) {
    const res = await addGuestAction(invitationId, values);
    if (!res.ok || !res.guest) {
      toast({
        title: "Gagal menambahkan tamu",
        description: res.error,
        variant: "error",
      });
      return;
    }

    setGuests((prev) => [res.guest, ...prev]);
    reset();
    toast({ title: "Tamu berhasil ditambahkan", variant: "success" });
  }

  async function handleCsvFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const content = await file.text();
      const res = await importGuestsCsvAction(invitationId, content);
      if (!res.ok) {
        toast({
          title: "Impor CSV belum berhasil",
          description: res.error,
          variant: "error",
        });
        return;
      }

      toast({
        title: `${res.importedCount} nama tamu berhasil diimpor`,
        variant: "success",
      });
      router.refresh();
    } finally {
      setImporting(false);
      if (csvInputRef.current) csvInputRef.current.value = "";
    }
  }

  function downloadSampleCsv() {
    const sample =
      "\uFEFFnama,nomor_wa\r\nBapak Hendra & Keluarga,081234567890\r\nIbu Ratna Wulan,082233445566\r\nRaka Mahardika,\r\n";
    const blob = new Blob([sample], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "contoh-daftar-tamu.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function formatMessageForGuest(guest: GuestItemView) {
    const link = buildPersonalInvitationLink(siteUrl, slug, guest.name);
    return template
      .replace(/\{nama\}/g, guest.name)
      .replace(/\{mempelai\}/g, coupleLabel)
      .replace(/\{link\}/g, link);
  }

  async function handleSendWhatsApp(guest: GuestItemView) {
    const message = formatMessageForGuest(guest);
    const cleanPhone = guest.phone ? normalizeWaPhone(guest.phone) : "";
    const waUrl = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(waUrl, "_blank", "noopener,noreferrer");

    const res = await markGuestSentAction(invitationId, guest.id, true);
    if (res.ok) {
      setGuests((prev) =>
        prev.map((g) =>
          g.id === guest.id
            ? { ...g, sentAt: res.sentAt ?? new Date().toISOString() }
            : g
        )
      );
    }
  }

  async function handleToggleSent(guest: GuestItemView) {
    const nextSent = !guest.sentAt;
    const res = await markGuestSentAction(invitationId, guest.id, nextSent);
    if (res.ok) {
      setGuests((prev) =>
        prev.map((g) =>
          g.id === guest.id ? { ...g, sentAt: res.sentAt ?? null } : g
        )
      );
    }
  }

  async function handleDelete(guestId: string) {
    const res = await deleteGuestAction(invitationId, guestId);
    if (res.ok) {
      setGuests((prev) => prev.filter((g) => g.id !== guestId));
      toast({ title: "Data tamu dihapus", variant: "info" });
    }
  }

  const filtered = guests.filter(
    (g) =>
      g.name.toLowerCase().includes(search.toLowerCase()) ||
      g.phone.includes(search)
  );

  const sentCount = guests.filter((g) => Boolean(g.sentAt)).length;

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
              href={`/dashboard/undangan/${invitationId}`}
              className="hover:text-deep-green"
            >
              Edit Undangan
            </Link>
          </div>
          <h1 className="mt-1 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
            Manajemen Tamu &mdash; {coupleLabel}
          </h1>
          <p className="mt-1 text-sm text-charcoal/70">
            {sentCount} dari {guests.length} undangan personal telah ditandai
            terkirim.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={csvInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleCsvFile}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={importing}
            onClick={() => csvInputRef.current?.click()}
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            Impor CSV
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={downloadSampleCsv}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Contoh CSV
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Manual Add Form */}
        <Card className="border-gold/25 bg-white/90 p-6 lg:col-span-5">
          <h2 className="font-heading text-2xl font-semibold text-charcoal">
            Tambah Tamu Baru
          </h2>
          <p className="mt-1 text-xs text-charcoal/65">
            Nama tamu akan otomatis tampil pada sampul undangan personal.
          </p>
          <form
            onSubmit={handleSubmit(onAddGuest)}
            className="mt-4 space-y-4"
            noValidate
          >
            <div>
              <Label htmlFor="guest-name">Nama Tamu / Keluarga</Label>
              <Input
                id="guest-name"
                placeholder="Contoh: Bpk. Hendra & Ibu"
                error={errors.name?.message}
                {...register("name")}
              />
            </div>
            <div>
              <Label htmlFor="guest-phone">Nomor WhatsApp (Opsional)</Label>
              <Input
                id="guest-phone"
                placeholder="Contoh: 081234567890"
                error={errors.phone?.message}
                {...register("phone")}
              />
            </div>
            <Button type="submit" isLoading={isSubmitting} className="w-full">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambahkan ke Daftar
            </Button>
          </form>
        </Card>

        {/* Editable Polite WhatsApp Message Template */}
        <Card className="border-gold/25 bg-white/90 p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-2xl font-semibold text-charcoal">
                Template Pengantar WhatsApp
              </h2>
              <p className="mt-0.5 text-xs text-charcoal/65">
                Gunakan variabel <code className="font-mono">{"{nama}"}</code>,{" "}
                <code className="font-mono">{"{mempelai}"}</code>, dan{" "}
                <code className="font-mono">{"{link}"}</code>.
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setTemplate(DEFAULT_WA_TEMPLATE)}
            >
              Reset Template
            </Button>
          </div>
          <Textarea
            rows={7}
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            className="mt-3 text-xs leading-relaxed"
          />
        </Card>
      </div>

      {/* Guest List */}
      <Card className="border-gold/25 bg-white/90 p-6">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="font-heading text-2xl font-semibold text-charcoal">
            Daftar Tamu Undangan ({filtered.length})
          </h2>
          <div className="w-full sm:w-72">
            <Input
              placeholder="Cari nama atau nomor WA..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {guests.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Belum ada daftar tamu"
            description="Tambahkan nama tamu secara manual atau unggah berkas CSV berisi kolom nama dan nomor WhatsApp."
          />
        ) : filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-charcoal/60">
            Tidak ditemukan tamu dengan kata kunci pencarian tersebut.
          </p>
        ) : (
          <div className="space-y-3">
            {filtered.map((guest) => {
              const personalLink = buildPersonalInvitationLink(
                siteUrl,
                slug,
                guest.name
              );

              return (
                <div
                  key={guest.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-gold/20 bg-ivory/75 p-4 lg:flex-row lg:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-heading text-xl font-semibold text-charcoal">
                        {guest.name}
                      </p>
                      {guest.sentAt ? (
                        <Badge variant="success">
                          Terkirim ({formatIndonesianDate(guest.sentAt, false)})
                        </Badge>
                      ) : (
                        <Badge variant="muted">Belum Dikirim</Badge>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-charcoal/65">
                      {guest.phone ? `WA: ${guest.phone}` : "Tanpa nomor WA"}
                    </p>
                    <p className="mt-1.5 truncate font-mono text-xs text-charcoal/65">
                      {personalLink}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="primary"
                      onClick={() => void handleSendWhatsApp(guest)}
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      Kirim via WhatsApp
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={async () => {
                        await navigator.clipboard.writeText(personalLink);
                        toast({
                          title: "Link personal disalin",
                          description: guest.name,
                          variant: "success",
                        });
                      }}
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Salin Link
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void handleToggleSent(guest)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {guest.sentAt ? "Batal Tandai" : "Tandai Terkirim"}
                    </Button>

                    <button
                      type="button"
                      aria-label={`Hapus ${guest.name}`}
                      onClick={() => void handleDelete(guest.id)}
                      className="rounded-xl p-2 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
