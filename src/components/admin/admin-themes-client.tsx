"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Pencil } from "lucide-react";
import { updateThemeAction } from "@/server/actions/admin";
import { SingleImageUploader } from "@/components/dashboard/media-uploader";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge, Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";

export interface AdminThemeItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  previewImage: string;
  accentColor: string;
  isPremium: boolean;
  isActive: boolean;
  sortOrder: number;
  invitationCount: number;
}

export function AdminThemesClient({ themes }: { themes: AdminThemeItem[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [editing, setEditing] = React.useState<AdminThemeItem | null>(null);
  const [saving, setSaving] = React.useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;

    setSaving(true);
    const res = await updateThemeAction({
      id: editing.id,
      name: editing.name,
      description: editing.description,
      previewImage: editing.previewImage,
      accentColor: editing.accentColor,
      isPremium: editing.isPremium,
      isActive: editing.isActive,
      sortOrder: editing.sortOrder,
    });
    setSaving(false);

    if (!res.ok) {
      toast({
        title: "Gagal memperbarui tema",
        description: res.error,
        variant: "error",
      });
      return;
    }

    toast({ title: "Tema berhasil diperbarui", variant: "success" });
    setEditing(null);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-gold">
          Koleksi Desain
        </p>
        <h1 className="mt-1 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
          Kelola Tema Undangan
        </h1>
        <p className="mt-1 text-sm text-charcoal/70">
          Atur status aktif, urutan katalog, dan gambar pratinjau untuk setiap
          komponen tema pada <code className="font-mono">src/themes/</code>.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {themes.map((t) => (
          <Card
            key={t.id}
            className="flex flex-col overflow-hidden border-gold/25 bg-white/90"
          >
            <div className="relative aspect-[3/4] w-full bg-sand/40">
              <Image
                src={t.previewImage}
                alt={t.name}
                fill
                sizes="300px"
                className="object-cover"
              />
              <div className="absolute left-3 top-3 flex gap-2">
                <Badge variant={t.isActive ? "success" : "muted"}>
                  {t.isActive ? "Ditampilkan" : "Disembunyikan"}
                </Badge>
                <Badge variant="default">Urutan #{t.sortOrder}</Badge>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <h2 className="font-heading text-2xl font-semibold text-charcoal">
                  {t.name}
                </h2>
                <p className="font-mono text-xs text-charcoal/55">{t.slug}</p>
                <p className="mt-2 text-xs leading-relaxed text-charcoal/70">
                  {t.description}
                </p>
                <p className="mt-2 text-xs text-charcoal/55">
                  Dipakai oleh {t.invitationCount} undangan
                </p>
              </div>

              <div className="mt-5 flex items-center gap-2 border-t border-gold/20 pt-4">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  className="flex-1"
                  onClick={() => setEditing(t)}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Atur Tema
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/demo/${t.slug}`} target="_blank">
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Demo
                  </Link>
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
        title={editing ? `Pengaturan Tema ${editing.name}` : "Edit Tema"}
      >
        {editing ? (
          <form onSubmit={handleSave} className="space-y-4">
            <SingleImageUploader
              label="Gambar Pratinjau Katalog"
              value={editing.previewImage}
              onChange={(url) =>
                setEditing((p) =>
                  p
                    ? {
                        ...p,
                        previewImage: url || `/images/themes/${p.slug}.svg`,
                      }
                    : null
                )
              }
            />

            <div>
              <Label>Nama Tema</Label>
              <Input
                required
                value={editing.name}
                onChange={(e) =>
                  setEditing((p) => (p ? { ...p, name: e.target.value } : null))
                }
              />
            </div>

            <div>
              <Label>Deskripsi</Label>
              <Textarea
                rows={2}
                required
                value={editing.description}
                onChange={(e) =>
                  setEditing((p) =>
                    p ? { ...p, description: e.target.value } : null
                  )
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Urutan Tampil</Label>
                <Input
                  type="number"
                  min={0}
                  value={editing.sortOrder}
                  onChange={(e) =>
                    setEditing((p) =>
                      p ? { ...p, sortOrder: Number(e.target.value) } : null
                    )
                  }
                />
              </div>
              <div>
                <Label>Warna Aksen (#Hex)</Label>
                <Input
                  value={editing.accentColor}
                  onChange={(e) =>
                    setEditing((p) =>
                      p ? { ...p, accentColor: e.target.value } : null
                    )
                  }
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-5 rounded-xl bg-sand/45 p-3.5 text-xs">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editing.isActive}
                  onChange={(e) =>
                    setEditing((p) =>
                      p ? { ...p, isActive: e.target.checked } : null
                    )
                  }
                  className="h-4 w-4 accent-deep-green"
                />
                <span>Tampilkan di Katalog</span>
              </label>

              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editing.isPremium}
                  onChange={(e) =>
                    setEditing((p) =>
                      p ? { ...p, isPremium: e.target.checked } : null
                    )
                  }
                  className="h-4 w-4 accent-deep-green"
                />
                <span>Label Koleksi Eksklusif</span>
              </label>
            </div>

            <div className="flex justify-end gap-2.5">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setEditing(null)}
              >
                Batal
              </Button>
              <Button type="submit" isLoading={saving}>
                Simpan Perubahan
              </Button>
            </div>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
