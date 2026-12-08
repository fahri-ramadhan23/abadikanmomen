"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Power } from "lucide-react";
import {
  togglePackageActiveAction,
  upsertPackageAction,
} from "@/server/actions/admin";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge, Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { formatRupiah, slugify } from "@/lib/utils";

export interface AdminPackageItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  durationMonths: number;
  maxPhotos: number;
  features: string[];
  hasMusic: boolean;
  hasWishes: boolean;
  hasDigitalGift: boolean;
  hasLoveStory: boolean;
  removeWatermark: boolean;
  customSlug: boolean;
  allThemes: boolean;
  isPopular: boolean;
  isActive: boolean;
  sortOrder: number;
}

export function AdminPackagesClient({
  packages,
}: {
  packages: AdminPackageItem[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const [form, setForm] = React.useState({
    id: "" as string | undefined,
    name: "",
    slug: "",
    description: "",
    price: 49000,
    durationMonths: 3,
    maxPhotos: 6,
    featuresText: "",
    hasMusic: false,
    hasWishes: false,
    hasDigitalGift: false,
    hasLoveStory: false,
    removeWatermark: false,
    customSlug: false,
    allThemes: false,
    isPopular: false,
    isActive: true,
    sortOrder: 1,
  });

  function openEdit(pkg: AdminPackageItem) {
    setForm({
      id: pkg.id,
      name: pkg.name,
      slug: pkg.slug,
      description: pkg.description,
      price: pkg.price,
      durationMonths: pkg.durationMonths,
      maxPhotos: pkg.maxPhotos,
      featuresText: pkg.features.join("\n"),
      hasMusic: pkg.hasMusic,
      hasWishes: pkg.hasWishes,
      hasDigitalGift: pkg.hasDigitalGift,
      hasLoveStory: pkg.hasLoveStory,
      removeWatermark: pkg.removeWatermark,
      customSlug: pkg.customSlug,
      allThemes: pkg.allThemes,
      isPopular: pkg.isPopular,
      isActive: pkg.isActive,
      sortOrder: pkg.sortOrder,
    });
    setModalOpen(true);
  }

  function openNew() {
    setForm({
      id: undefined,
      name: "",
      slug: "",
      description: "",
      price: 99000,
      durationMonths: 6,
      maxPhotos: 12,
      featuresText: "Masa aktif 6 bulan\nGaleri hingga 12 foto\nRSVP & Google Maps",
      hasMusic: true,
      hasWishes: true,
      hasDigitalGift: true,
      hasLoveStory: true,
      removeWatermark: true,
      customSlug: false,
      allThemes: false,
      isPopular: false,
      isActive: true,
      sortOrder: packages.length + 1,
    });
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await upsertPackageAction({
      ...form,
      slug: form.slug || slugify(form.name),
    });
    setSaving(false);

    if (!res.ok) {
      toast({
        title: "Gagal menyimpan paket",
        description: res.error,
        variant: "error",
      });
      return;
    }

    toast({ title: "Data paket berhasil disimpan", variant: "success" });
    setModalOpen(false);
    router.refresh();
  }

  async function handleToggle(pkg: AdminPackageItem) {
    const res = await togglePackageActiveAction(pkg.id, !pkg.isActive);
    if (res.ok) {
      toast({
        title: pkg.isActive ? "Paket dinonaktifkan" : "Paket diaktifkan",
        variant: "info",
      });
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-gold">
            Katalog Harga
          </p>
          <h1 className="mt-1 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
            Kelola Paket Undangan
          </h1>
        </div>

        <Button type="button" onClick={openNew}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah Paket
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {packages.map((pkg) => (
          <Card
            key={pkg.id}
            className="flex flex-col justify-between border-gold/25 bg-white/90 p-6"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-3xl font-semibold text-charcoal">
                  {pkg.name}
                </h2>
                <Badge variant={pkg.isActive ? "success" : "muted"}>
                  {pkg.isActive ? "Aktif" : "Nonaktif"}
                </Badge>
              </div>
              <p className="mt-2 font-heading text-3xl font-semibold text-deep-green">
                {formatRupiah(pkg.price)}
              </p>
              <p className="mt-1 text-xs text-charcoal/65">
                Masa aktif {pkg.durationMonths} bulan &bull; Batas {pkg.maxPhotos}{" "}
                foto
              </p>
              <ul className="mt-4 space-y-1.5 border-t border-gold/20 pt-4 text-xs text-charcoal/80">
                {pkg.features.map((f) => (
                  <li key={f}>&bull; {f}</li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex items-center gap-2.5 border-t border-gold/20 pt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => openEdit(pkg)}
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit
              </Button>
              <Button
                type="button"
                variant={pkg.isActive ? "secondary" : "primary"}
                size="sm"
                onClick={() => void handleToggle(pkg)}
              >
                <Power className="h-3.5 w-3.5" aria-hidden="true" />
                {pkg.isActive ? "Nonaktifkan" : "Aktifkan"}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={form.id ? `Edit Paket ${form.name}` : "Tambah Paket Baru"}
        className="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Nama Paket</Label>
              <Input
                required
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    name: e.target.value,
                    slug: p.id ? p.slug : slugify(e.target.value),
                  }))
                }
              />
            </div>
            <div>
              <Label>Slug Paket</Label>
              <Input
                required
                value={form.slug}
                onChange={(e) =>
                  setForm((p) => ({ ...p, slug: slugify(e.target.value) }))
                }
              />
            </div>
          </div>

          <div>
            <Label>Deskripsi Singkat</Label>
            <Input
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <Label>Harga (Rp)</Label>
              <Input
                type="number"
                min={0}
                required
                value={form.price}
                onChange={(e) =>
                  setForm((p) => ({ ...p, price: Number(e.target.value) }))
                }
              />
            </div>
            <div>
              <Label>Masa Aktif (Bulan)</Label>
              <Input
                type="number"
                min={1}
                required
                value={form.durationMonths}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    durationMonths: Number(e.target.value),
                  }))
                }
              />
            </div>
            <div>
              <Label>Batas Foto</Label>
              <Input
                type="number"
                min={1}
                required
                value={form.maxPhotos}
                onChange={(e) =>
                  setForm((p) => ({ ...p, maxPhotos: Number(e.target.value) }))
                }
              />
            </div>
          </div>

          <div>
            <Label>Daftar Fitur (Satu baris per fitur)</Label>
            <Textarea
              rows={5}
              required
              value={form.featuresText}
              onChange={(e) =>
                setForm((p) => ({ ...p, featuresText: e.target.value }))
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-sand/45 p-3.5 text-xs">
            {(
              [
                ["removeWatermark", "Hapus Watermark"],
                ["isPopular", "Label Pilihan Favorit"],
                ["hasMusic", "Musik Latar"],
                ["hasWishes", "Buku Ucapan"],
                ["hasDigitalGift", "Amplop Digital"],
                ["isActive", "Tampilkan Paket"],
              ] as const
            ).map(([field, label]) => (
              <label key={field} className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form[field]}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, [field]: e.target.checked }))
                  }
                  className="h-4 w-4 accent-deep-green"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          <div className="flex justify-end gap-2.5">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" isLoading={saving}>
              Simpan Paket
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
