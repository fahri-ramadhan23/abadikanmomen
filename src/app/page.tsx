import Link from "next/link";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 py-20 text-center">
      <p className="text-xs uppercase tracking-[0.25em] text-gold">
        {SITE_NAME}
      </p>
      <h1 className="mt-4 max-w-2xl font-heading text-4xl font-semibold text-charcoal sm:text-6xl">
        {SITE_TAGLINE}
      </h1>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Button asChild size="lg">
          <Link href="/register">Mulai Sekarang</Link>
        </Button>
        <Button variant="outline" asChild size="lg">
          <Link href="/login">Masuk</Link>
        </Button>
      </div>
    </main>
  );
}
