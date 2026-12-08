"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Eye, KeyRound, Power, Users } from "lucide-react";
import {
  resetUserPasswordAction,
  toggleUserActiveAction,
} from "@/server/actions/admin";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Badge, Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { formatIndonesianDate } from "@/lib/utils";

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "USER";
  isActive: boolean;
  createdAt: string;
  invitationCount: number;
  orderCount: number;
  invitations: Array<{
    id: string;
    slug: string;
    status: string;
  }>;
}

export function AdminUsersClient({
  users,
  currentAdminId,
}: {
  users: AdminUserRow[];
  currentAdminId: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [query, setQuery] = React.useState("");
  const [detailUser, setDetailUser] = React.useState<AdminUserRow | null>(null);
  const [resetTarget, setResetTarget] = React.useState<AdminUserRow | null>(
    null
  );
  const [newPassword, setNewPassword] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(query.toLowerCase()) ||
      u.email.toLowerCase().includes(query.toLowerCase())
  );

  async function handleToggleActive(u: AdminUserRow) {
    const res = await toggleUserActiveAction(u.id, !u.isActive);
    if (!res.ok) {
      toast({
        title: "Gagal mengubah status akun",
        description: res.error,
        variant: "error",
      });
      return;
    }

    toast({
      title: u.isActive ? "Akun dinonaktifkan" : "Akun diaktifkan kembali",
      variant: "success",
    });
    router.refresh();
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!resetTarget) return;

    setSubmitting(true);
    const res = await resetUserPasswordAction(resetTarget.id, newPassword);
    setSubmitting(false);

    if (!res.ok) {
      toast({
        title: "Reset kata sandi gagal",
        description: res.error,
        variant: "error",
      });
      return;
    }

    toast({
      title: "Kata sandi berhasil direset",
      description: `Akun ${resetTarget.email} telah diperbarui.`,
      variant: "success",
    });
    setResetTarget(null);
    setNewPassword("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-gold">
            Manajemen Pelanggan
          </p>
          <h1 className="mt-1 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
            Daftar Pengguna ({users.length})
          </h1>
        </div>

        <div className="w-full sm:w-80">
          <Input
            placeholder="Cari nama atau email pengguna..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Pengguna tidak ditemukan"
          description="Belum ada akun yang cocok dengan kata kunci pencarian Anda."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((u) => (
            <Card
              key={u.id}
              className="flex flex-col justify-between gap-4 border-gold/25 bg-white/90 p-5 lg:flex-row lg:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-heading text-2xl font-semibold text-charcoal">
                    {u.name}
                  </h2>
                  <Badge variant={u.role === "ADMIN" ? "gold" : "default"}>
                    {u.role}
                  </Badge>
                  <Badge variant={u.isActive ? "success" : "danger"}>
                    {u.isActive ? "Aktif" : "Nonaktif"}
                  </Badge>
                </div>
                <p className="mt-0.5 text-sm text-charcoal/75">{u.email}</p>
                <p className="mt-1 text-xs text-charcoal/55">
                  Terdaftar {formatIndonesianDate(u.createdAt, false)} &bull;{" "}
                  {u.invitationCount} undangan &bull; {u.orderCount} pesanan
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setDetailUser(u)}
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Detail
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setResetTarget(u);
                    setNewPassword("");
                  }}
                >
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset Sandi
                </Button>

                {u.id !== currentAdminId ? (
                  <Button
                    type="button"
                    variant={u.isActive ? "danger" : "primary"}
                    size="sm"
                    onClick={() => void handleToggleActive(u)}
                  >
                    <Power className="h-3.5 w-3.5" aria-hidden="true" />
                    {u.isActive ? "Nonaktifkan" : "Aktifkan"}
                  </Button>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        open={Boolean(detailUser)}
        onOpenChange={(open) => !open && setDetailUser(null)}
        title={detailUser?.name ?? "Detail Pengguna"}
        description={detailUser?.email}
      >
        {detailUser ? (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-sand/50 p-3.5 text-xs">
              <div>
                <p className="text-charcoal/60">Peran Akun</p>
                <p className="mt-0.5 font-semibold text-charcoal">
                  {detailUser.role}
                </p>
              </div>
              <div>
                <p className="text-charcoal/60">Status Login</p>
                <p className="mt-0.5 font-semibold text-charcoal">
                  {detailUser.isActive ? "Diizinkan Masuk" : "Diblokir / Nonaktif"}
                </p>
              </div>
            </div>

            <div>
              <p className="font-medium text-charcoal">
                Daftar Undangan ({detailUser.invitations.length})
              </p>
              {detailUser.invitations.length === 0 ? (
                <p className="mt-1 text-xs text-charcoal/60">
                  Belum membuat draf undangan.
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {detailUser.invitations.map((inv) => (
                    <li
                      key={inv.id}
                      className="flex items-center justify-between rounded-xl border border-gold/25 bg-white px-3.5 py-2 text-xs"
                    >
                      <span className="font-mono">/{inv.slug}</span>
                      <Badge variant="default">{inv.status}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        open={Boolean(resetTarget)}
        onOpenChange={(open) => !open && setResetTarget(null)}
        title="Reset Kata Sandi Pengguna"
        description={
          resetTarget
            ? `Tetapkan kata sandi baru untuk akun ${resetTarget.email}.`
            : ""
        }
      >
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div>
            <Label htmlFor="admin-reset-pw">Kata Sandi Baru</Label>
            <Input
              id="admin-reset-pw"
              type="text"
              required
              minLength={8}
              placeholder="Minimal 8 karakter"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2.5">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setResetTarget(null)}
            >
              Batal
            </Button>
            <Button type="submit" isLoading={submitting}>
              Simpan Sandi Baru
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
