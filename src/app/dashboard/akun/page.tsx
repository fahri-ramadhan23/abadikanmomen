import type { Metadata } from "next";
import { requireUser } from "@/server/auth";
import { AccountForms } from "@/components/dashboard/account-forms";

export const metadata: Metadata = {
  title: "Pengaturan Akun",
};

export default async function AccountSettingsPage() {
  const user = await requireUser();

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-gold">
          Keamanan &amp; Profil
        </p>
        <h1 className="mt-1 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
          Pengaturan Akun
        </h1>
      </div>

      <AccountForms initialName={user.name} email={user.email} />
    </div>
  );
}
