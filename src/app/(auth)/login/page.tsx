import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke dasbor Abadikan Momen untuk mengelola undangan pernikahan digital Anda.",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-ivory px-4 py-12">
      <Suspense fallback={<Skeleton className="h-96 w-full max-w-md" />}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
