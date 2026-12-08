"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { changePasswordSchema, profileSchema } from "@/lib/validations";
import {
  changePasswordAction,
  updateProfileAction,
} from "@/server/actions/account";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

type ProfileValues = z.infer<typeof profileSchema>;
type PasswordValues = z.infer<typeof changePasswordSchema>;

export function AccountForms({
  initialName,
  email,
}: {
  initialName: string;
  email: string;
}) {
  const router = useRouter();
  const { toast } = useToast();

  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: initialName },
  });

  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  async function onProfileSubmit(values: ProfileValues) {
    const res = await updateProfileAction(values);
    if (!res.ok) {
      toast({
        title: "Gagal memperbarui profil",
        description: res.error,
        variant: "error",
      });
      return;
    }
    toast({ title: "Nama profil diperbarui", variant: "success" });
    router.refresh();
  }

  async function onPasswordSubmit(values: PasswordValues) {
    const res = await changePasswordAction(values);
    if (!res.ok) {
      toast({
        title: "Gagal mengubah kata sandi",
        description: res.error,
        variant: "error",
      });
      return;
    }
    passwordForm.reset();
    toast({ title: "Kata sandi berhasil diperbarui", variant: "success" });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <Card className="border-gold/25 bg-white/90">
        <CardHeader>
          <CardTitle>Informasi Profil</CardTitle>
          <CardDescription>
            Perbarui nama tampilan yang tercatat pada akun Anda.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={profileForm.handleSubmit(onProfileSubmit)}
            className="space-y-4"
            noValidate
          >
            <div>
              <Label htmlFor="acc-email">Alamat Email</Label>
              <Input id="acc-email" value={email} disabled />
            </div>
            <div>
              <Label htmlFor="acc-name">Nama Lengkap</Label>
              <Input
                id="acc-name"
                error={profileForm.formState.errors.name?.message}
                {...profileForm.register("name")}
              />
            </div>
            <Button
              type="submit"
              isLoading={profileForm.formState.isSubmitting}
            >
              Simpan Profil
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-gold/25 bg-white/90">
        <CardHeader>
          <CardTitle>Ubah Kata Sandi</CardTitle>
          <CardDescription>
            Gunakan minimal 8 karakter agar akun Anda tetap aman.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
            className="space-y-4"
            noValidate
          >
            <div>
              <Label htmlFor="currentPassword">Kata Sandi Saat Ini</Label>
              <Input
                id="currentPassword"
                type="password"
                autoComplete="current-password"
                error={passwordForm.formState.errors.currentPassword?.message}
                {...passwordForm.register("currentPassword")}
              />
            </div>
            <div>
              <Label htmlFor="newPassword">Kata Sandi Baru</Label>
              <Input
                id="newPassword"
                type="password"
                autoComplete="new-password"
                error={passwordForm.formState.errors.newPassword?.message}
                {...passwordForm.register("newPassword")}
              />
            </div>
            <div>
              <Label htmlFor="confirmNewPassword">Ulangi Kata Sandi Baru</Label>
              <Input
                id="confirmNewPassword"
                type="password"
                autoComplete="new-password"
                error={passwordForm.formState.errors.confirmPassword?.message}
                {...passwordForm.register("confirmPassword")}
              />
            </div>
            <Button
              type="submit"
              variant="outline"
              isLoading={passwordForm.formState.isSubmitting}
            >
              Perbarui Kata Sandi
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
