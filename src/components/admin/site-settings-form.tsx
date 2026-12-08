"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { updateSiteSettingsAction } from "@/server/actions/admin";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

export function SiteSettingsForm({
  initialBrandName,
  initialWaNumber,
  initialPaymentAccounts,
}: {
  initialBrandName: string;
  initialWaNumber: string;
  initialPaymentAccounts: string;
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [brandName, setBrandName] = React.useState(initialBrandName);
  const [waNumber, setWaNumber] = React.useState(initialWaNumber);
  const [paymentAccounts, setPaymentAccounts] = React.useState(
    initialPaymentAccounts
  );
  const [saving, setSaving] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await updateSiteSettingsAction({
      brandName,
      waNumber,
      paymentAccounts,
    });
    setSaving(false);

    if (!res.ok) {
      toast({
        title: "Gagal menyimpan pengaturan",
        description: res.error,
        variant: "error",
      });
      return;
    }

    toast({ title: "Pengaturan situs diperbarui", variant: "success" });
    router.refresh();
  }

  return (
    <Card className="border-gold/25 bg-white/90 p-6">
      <h2 className="font-heading text-2xl font-semibold text-charcoal">
        Pengaturan Situs &amp; Pembayaran
      </h2>
      <p className="mt-1 text-sm text-charcoal/70">
        Informasi ini ditampilkan secara langsung pada halaman publik dan
        petunjuk pembayaran pelanggan.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="site-brand">Nama Brand</Label>
            <Input
              id="site-brand"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="site-wa">Nomor WhatsApp Admin</Label>
            <Input
              id="site-wa"
              placeholder="6282244064855"
              value={waNumber}
              onChange={(e) => setWaNumber(e.target.value)}
            />
          </div>
        </div>

        <div>
          <Label htmlFor="site-banks">
            Rekening Pembayaran yang Ditampilkan
          </Label>
          <Textarea
            id="site-banks"
            rows={2}
            value={paymentAccounts}
            onChange={(e) => setPaymentAccounts(e.target.value)}
          />
        </div>

        <Button type="submit" isLoading={saving}>
          Simpan Pengaturan Situs
        </Button>
      </form>
    </Card>
  );
}
