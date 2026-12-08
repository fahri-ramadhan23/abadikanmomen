"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterInput } from "@/lib/validations";
import { registerAction } from "@/server/actions/auth";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paketParam = searchParams.get("paket");
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: RegisterInput) {
    setServerError(null);
    const result = await registerAction(values);
    if (!result.ok) {
      setServerError(result.error ?? "Pendaftaran belum berhasil.");
      return;
    }

    const destination = paketParam
      ? `/dashboard/undangan/baru?paket=${encodeURIComponent(paketParam)}`
      : result.redirectTo ?? "/dashboard";
    router.push(destination);
    router.refresh();
  }

  return (
    <Card className="w-full max-w-md border-gold/30 bg-white/90">
      <CardHeader className="text-center">
        <Link
          href="/"
          className="mx-auto inline-block font-heading text-2xl font-semibold tracking-wide text-deep-green"
        >
          Abadikan Momen
        </Link>
        <div className="mx-auto my-3 w-16 gold-divider" />
        <CardTitle className="text-3xl">Buat Akun Baru</CardTitle>
        <CardDescription>
          Mulai rancang undangan digital dengan tampilan anggun dan personal.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {serverError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50/90 px-4 py-3 text-xs text-red-800"
            >
              {serverError}
            </div>
          ) : null}

          <div>
            <Label htmlFor="name">Nama Lengkap</Label>
            <Input
              id="name"
              autoComplete="name"
              placeholder="Contoh: Nadia Kusuma"
              error={errors.name?.message}
              {...register("name")}
            />
          </div>

          <div>
            <Label htmlFor="email">Alamat Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="nama@email.com"
              error={errors.email?.message}
              {...register("email")}
            />
          </div>

          <div>
            <Label htmlFor="password">Kata Sandi</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="Minimal 8 karakter"
              error={errors.password?.message}
              {...register("password")}
            />
          </div>

          <div>
            <Label htmlFor="confirmPassword">Ulangi Kata Sandi</Label>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Ketik ulang kata sandi"
              error={errors.confirmPassword?.message}
              {...register("confirmPassword")}
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            size="lg"
            isLoading={isSubmitting}
          >
            Daftar &amp; Mulai Buat Undangan
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-charcoal/70">
          Sudah punya akun?{" "}
          <Link
            href="/login"
            className="font-medium text-deep-green underline decoration-gold/60 underline-offset-4 hover:text-charcoal"
          >
            Masuk di sini
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
