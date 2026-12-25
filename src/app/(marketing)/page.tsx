import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  Gamepad2,
  Link2,
  MapPin,
  MessageSquareHeart,
  Music,
  Palette,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { COLOR_PALETTES } from "@/lib/palettes";
import {
  getPublicPackages,
  getPublicSiteConfig,
  getPublicThemes,
} from "@/server/queries/public";
import {
  FAQ_ITEMS,
  HIGHLIGHT_FEATURES,
  HOW_IT_WORKS_STEPS,
  SAMPLE_TESTIMONIALS,
} from "@/lib/marketing-data";
import { SITE_TAGLINE, buildWhatsAppUrl } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ThemeCard } from "@/components/marketing/theme-card";
import { PackageCard } from "@/components/marketing/package-card";
import { LiveCoverSimulator } from "@/components/marketing/live-cover-simulator";
import { PriceComparisonTable } from "@/components/marketing/price-comparison-table";

export const dynamic = "force-dynamic";

const FEATURE_ICONS = {
  game: Gamepad2,
  palette: Palette,
  rsvp: CalendarCheck,
  wishes: MessageSquareHeart,
  gift: Wallet,
  countdown: Clock,
  music: Music,
  maps: MapPin,
  "guest-link": Link2,
} as const;

export default async function LandingPage() {
  const [site, themes, packages] = await Promise.all([
    getPublicSiteConfig(),
    getPublicThemes(),
    getPublicPackages(),
  ]);

  const closingWaHref = buildWhatsAppUrl(
    `Halo ${site.brandName}, saya ingin berkonsultasi untuk memesan undangan pernikahan digital.`,
    site.waNumber
  );

  return (
    <main>
      {/* Section 2: Hero with smartphone invitation mockup */}
      <section className="relative overflow-hidden border-b border-gold/20 py-16 sm:py-24 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-white/85 px-3.5 py-1.5 text-xs font-medium text-charcoal shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              <span>16 Desain Adat &amp; Modern &bull; 14 Warna &bull; Mulai Rp49.000</span>
            </div>
            <h1 className="mt-5 font-heading text-4xl font-semibold leading-[1.1] text-charcoal xs:text-5xl lg:text-6xl">
              Kabar Bahagia yang Tersampaikan dengan Anggun dan Berkesan
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-charcoal/75 sm:text-lg">
              {SITE_TAGLINE} Dilengkapi pilihan adat hingga modern, bebas ganti
              warna sesuka hati, serta permainan interaktif yang membuat tamu
              antusias membuka undangan Anda.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Button size="lg" variant="primary" asChild>
                <Link href="/register">Buat Undangan Sekarang</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/tema">Lihat 16 Desain Tema</Link>
              </Button>
              <Button size="lg" variant="ghost" asChild>
                <Link href="/aras-dan-nadia?to=Tamu+Kehormatan">
                  Lihat Contoh Jadi &rarr;
                </Link>
              </Button>
            </div>

            <dl className="mt-10 grid max-w-xl grid-cols-3 gap-4 border-t border-gold/25 pt-6 sm:grid-cols-4">
              <div>
                <dt className="text-xs text-charcoal/60">Mulai dari</dt>
                <dd className="mt-0.5 font-heading text-2xl font-semibold text-charcoal">
                  Rp49.000
                </dd>
              </div>
              <div>
                <dt className="text-xs text-charcoal/60">Variasi Gaya</dt>
                <dd className="mt-0.5 font-heading text-2xl font-semibold text-charcoal">
                  224 Warna
                </dd>
              </div>
              <div>
                <dt className="text-xs text-charcoal/60">Tautan Tamu</dt>
                <dd className="mt-0.5 font-heading text-2xl font-semibold text-charcoal">
                  Tanpa Batas
                </dd>
              </div>
              <div className="hidden sm:block">
                <dt className="text-xs text-charcoal/60">Hiburan Tamu</dt>
                <dd className="mt-0.5 font-heading text-2xl font-semibold text-charcoal">
                  3 Mini-Game
                </dd>
              </div>
            </dl>
          </div>

          <div className="relative flex justify-center lg:col-span-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-full bg-sand/70 blur-3xl"
            />
            <div className="relative">
              {/* Floating feature badge top-left */}
              <div className="absolute -left-5 top-10 z-10 hidden rounded-2xl border border-gold/35 bg-white/95 px-3.5 py-2.5 shadow-soft sm:block">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-gold">
                  Fitur Favorit
                </p>
                <p className="text-xs font-medium text-charcoal">
                  Kuis &amp; Game Tangkap Buket
                </p>
              </div>

              {/* Floating feature badge bottom-right */}
              <div className="absolute -right-5 bottom-14 z-10 hidden rounded-2xl border border-gold/35 bg-white/95 px-3.5 py-2.5 shadow-soft sm:block">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-deep-green">
                  12 Palet Warna
                </p>
                <div className="mt-1 flex items-center gap-1">
                  {COLOR_PALETTES.slice(0, 6).map((p) => (
                    <span
                      key={p.id}
                      className="h-3 w-3 rounded-full border border-black/10"
                      style={{ backgroundColor: p.accent }}
                    />
                  ))}
                </div>
              </div>

              <div
                aria-label="Ilustrasi tampilan undangan di layar ponsel"
                className="relative w-full max-w-[310px] rounded-[2.6rem] border-[6px] border-charcoal bg-charcoal p-2.5 shadow-soft"
              >
                <div className="mx-auto mb-2 h-1.5 w-16 rounded-full bg-ivory/25" />
                <div className="rounded-[2rem] border border-gold/45 bg-ivory px-6 py-10 text-center">
                  <p className="text-[10px] uppercase tracking-[0.28em] text-gold">
                    Undangan Pernikahan
                  </p>
                  <div className="mx-auto my-5 flex h-24 w-24 items-center justify-center rounded-full border border-gold/45 bg-sand/70 font-heading text-3xl text-charcoal">
                    A &amp; N
                  </div>
                  <h2 className="font-heading text-3xl font-semibold text-charcoal">
                    Aras &amp; Nadia
                  </h2>
                  <div className="mx-auto my-3 w-20 gold-divider" />
                  <p className="text-xs text-charcoal/70">
                    Sabtu, 14 Februari 2027 &bull; Yogyakarta
                  </p>

                  <div className="mt-6 rounded-xl border border-gold/25 bg-sand/45 px-4 py-3">
                    <p className="text-[11px] text-charcoal/65">
                      Kepada Yth. Bapak/Ibu/Saudara/i
                    </p>
                    <p className="mt-0.5 font-heading text-lg font-semibold text-charcoal">
                      Keluarga Bpk. Hendra
                    </p>
                  </div>

                  <Link
                    href="/aras-dan-nadia?to=Keluarga+Bpk.+Hendra"
                    className="mt-6 inline-flex h-10 w-full items-center justify-center rounded-full bg-deep-green px-5 text-xs font-medium tracking-wider text-ivory transition-colors hover:bg-deep-green/90"
                  >
                    Buka Undangan Contoh
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Live Studio Simulator */}
      <section className="border-b border-gold/20 bg-ivory py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <LiveCoverSimulator waNumber={site.waNumber} />
        </div>
      </section>

      {/* Section 3: Cara kerja 3 langkah */}
      <section
        id="cara-kerja"
        className="border-b border-gold/20 bg-sand/35 py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs uppercase tracking-[0.24em] text-gold">
              Mudah &amp; Terarah
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
              Tiga Langkah Menuju Undangan Siap Sebar
            </h2>
            <p className="mt-3 text-sm text-charcoal/70 sm:text-base">
              Tanpa pengaturan teknis yang membingungkan. Setiap tahap tersimpan
              otomatis sebagai draf di akun Anda.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <Card
                key={item.step}
                className="border-gold/25 bg-ivory/90 p-7"
              >
                <span className="font-heading text-3xl font-semibold text-gold">
                  {item.step}
                </span>
                <div className="my-3.5 h-px w-12 bg-gold/40" />
                <h3 className="font-heading text-2xl font-semibold text-charcoal">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/75">
                  {item.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Galeri tema */}
      <section className="border-b border-gold/20 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-gold">
                Koleksi Desain Orisinal
              </p>
              <h2 className="mt-2 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
                Pilihan Tema yang Bersih dan Berkelas
              </h2>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/tema">Lihat Seluruh Katalog</Link>
            </Button>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2 rounded-2xl border border-gold/25 bg-white/80 p-3.5">
            <span className="mr-1 text-xs font-medium text-charcoal/70">
              Coba 14 Palet Warna:
            </span>
            {COLOR_PALETTES.map((p) => (
              <Link
                key={p.id}
                href={`/demo/rona-blush?warna=${p.id}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/10 bg-ivory/80 px-2.5 py-1 text-xs font-medium text-charcoal transition-transform hover:-translate-y-0.5"
              >
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: p.accent }}
                />
                {p.name}
              </Link>
            ))}
          </div>

          <div className="mt-10">
            {themes.length === 0 ? (
              <EmptyState
                title="Koleksi tema sedang disiapkan"
                description="Silakan hubungi kami melalui WhatsApp untuk melihat contoh desain terbaru."
              />
            ) : (
              <>
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                  {themes.slice(0, 6).map((theme) => (
                    <ThemeCard
                      key={theme.id}
                      theme={theme}
                      waNumber={site.waNumber}
                    />
                  ))}
                </div>
                <div className="mt-10 text-center">
                  <Button size="lg" variant="outline" asChild>
                    <Link href="/tema">
                      Jelajahi Seluruh {themes.length} Desain Tema &amp; Kategori Selera
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Section 5: Fitur unggulan */}
      <section className="border-b border-gold/20 bg-sand/30 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs uppercase tracking-[0.24em] text-gold">
              Kelengkapan Acara
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
              Seluruh Kebutuhan Undangan Digital dalam Satu Tempat
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {HIGHLIGHT_FEATURES.map((feat) => {
              const Icon = FEATURE_ICONS[feat.key];
              return (
                <Card
                  key={feat.key}
                  className="border-gold/25 bg-white/85 p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold/30 bg-sand/60 text-deep-green">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-heading text-2xl font-semibold text-charcoal">
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-charcoal/70">
                    {feat.description}
                  </p>
                </Card>
              );
            })}
          </div>

          {/* Interactive Game Highlight Banner */}
          <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl border border-gold/35 bg-white/90 p-7 shadow-card sm:p-9 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
                Pengalaman Tamu Lebih Seru
              </p>
              <h3 className="mt-2 font-heading text-2xl font-semibold text-charcoal sm:text-3xl">
                Dilengkapi 3 Mini-Game Interaktif &amp; Papan Skor Tamu
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/75">
                Buat undangan Anda lebih berkesan dibanding undangan biasa. Tamu
                dapat menjawab <strong>Kuis Kenal Mempelai</strong>, bermain{" "}
                <strong>Tangkap Buket Bunga</strong>, dan{" "}
                <strong>Cocok Kartu Momen</strong> langsung dari layar ponsel.
              </p>
            </div>
            <Button size="lg" variant="primary" asChild className="shrink-0">
              <Link href="/aras-dan-nadia?to=Sahabat+Kami">
                Coba Mainkan Contohnya
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Section 6: Harga (3 paket) */}
      <section className="border-b border-gold/20 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs uppercase tracking-[0.24em] text-gold">
              Harga Jujur &amp; Terjangkau
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
              Tampilan Premium Tanpa Biaya Berlebihan
            </h2>
            <p className="mt-3 text-sm text-charcoal/70 sm:text-base">
              Sekali bayar untuk satu acara pernikahan, tanpa biaya langganan
              bulanan tersembunyi.
            </p>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard
                key={pkg.id}
                pkg={pkg}
                waNumber={site.waNumber}
              />
            ))}
          </div>

          <div className="mt-10 grid gap-4 rounded-2xl border border-gold/25 bg-sand/40 p-5 text-xs text-charcoal/80 sm:grid-cols-3 sm:p-6">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-deep-green" />
              <div>
                <p className="font-semibold text-charcoal">Bebas Revisi Data</p>
                <p className="mt-0.5 text-charcoal/70">
                  Ubah foto, jam acara, dan titik lokasi kapan pun tanpa ganti link.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-deep-green" />
              <div>
                <p className="font-semibold text-charcoal">Pembayaran Resmi</p>
                <p className="mt-0.5 text-charcoal/70">
                  {site.paymentAccounts} &bull; Sekali bayar tanpa biaya bulanan.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-deep-green" />
              <div>
                <p className="font-semibold text-charcoal">Coba Draf Gratis</p>
                <p className="mt-0.5 text-charcoal/70">
                  Susun &amp; lihat pratinjau undangan lebih dulu sebelum membayar.
                </p>
              </div>
            </div>
          </div>
          <div className="mt-10">
            <PriceComparisonTable />
          </div>
        </div>
      </section>

      {/* Section 7: Testimoni (data contoh) */}
      <section className="border-b border-gold/20 bg-sand/35 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs uppercase tracking-[0.24em] text-gold">
              Cerita Pasangan
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
              Kesan Hangat di Hari Istimewa
            </h2>
            <p className="mt-2 text-xs text-charcoal/55">
              Ilustrasi ulasan contoh untuk pratinjau tampilan platform
            </p>
          </div>

          {/* Sample testimonial cards (CONTOH DATA) */}
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {SAMPLE_TESTIMONIALS.map((item) => (
              <Card
                key={item.id}
                className="flex flex-col justify-between border-gold/25 bg-ivory p-7"
              >
                <p className="text-sm leading-relaxed text-charcoal/80">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <div className="mt-6 border-t border-gold/20 pt-4">
                  <p className="font-heading text-xl font-semibold text-charcoal">
                    {item.couple}
                  </p>
                  <p className="text-xs text-charcoal/60">
                    {item.city} &bull; Tema {item.themeUsed}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Section 8: FAQ (accordion) */}
      <section className="border-b border-gold/20 py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs uppercase tracking-[0.24em] text-gold">
              Tanya Jawab
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold text-charcoal sm:text-4xl">
              Pertanyaan yang Sering Diajukan
            </h2>
          </div>

          <Accordion type="single" collapsible className="mt-10 space-y-3">
            {FAQ_ITEMS.map((faq) => (
              <AccordionItem key={faq.id} value={faq.id}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Section 9: CTA penutup */}
      <section className="py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-gold/35 bg-deep-green px-6 py-14 text-center text-ivory shadow-soft sm:px-12">
            <p className="text-xs uppercase tracking-[0.25em] text-gold">
              Mulai Hari Ini
            </p>
            <h2 className="mx-auto mt-3 max-w-2xl font-heading text-3xl font-semibold text-ivory sm:text-5xl">
              Siapkan Undangan Pernikahan Anda dengan Tenang dan Sepenuh Hati
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ivory/80 sm:text-base">
              Buat akun gratis untuk mencoba menyusun draf undangan terlebih
              dahulu, atau hubungi tim kami untuk dibantu dari awal.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Button variant="gold" size="lg" asChild>
                <Link href="/register">Buat Undangan Sekarang</Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-gold/50 text-ivory hover:bg-ivory/10"
                asChild
              >
                <a
                  href={closingWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Konsultasi via WhatsApp
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
