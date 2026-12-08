"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@/lib/validations";
import { loginAction } from "@/server/actions/auth";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginInput) {
    setServerError(null);
    const result = await loginAction(values);
    if (!result.ok) {
      setServerError(result.error ?? "Gagal masuk ke akun.");
      return;
    }

    const safeCallback =
      callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("//")
        ? callbackUrl
        : result.redirectTo ?? "/dashboard";

    router.push(safeCallback);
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
        <CardTitle className="text-3xl">Selamat Datang Kembali</CardTitle>
        <CardDescription>
          Masuk untuk melanjutkan penyusunan undangan hari bahagia Anda.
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
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
              error={errors.password?.message}
              {...register("password")}
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            size="lg"
            isLoading={isSubmitting}
          >
            Masuk ke Akun
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-charcoal/70">
          Belum memiliki akun?{" "}
          <Link
            href="/register"
            className="font-medium text-deep-green underline decoration-gold/60 underline-offset-4 hover:text-charcoal"
          >
            Daftar sekarang
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
