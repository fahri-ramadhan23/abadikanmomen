import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Daftar Akun",
  description: "Daftar akun gratis di Abadikan Momen dan mulai rancang undangan pernikahan digital Anda.",
};

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-ivory px-4 py-12">
      <RegisterForm />
    </main>
  );
}
