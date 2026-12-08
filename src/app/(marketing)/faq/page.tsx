import type { Metadata } from "next";
import { getPublicSiteConfig } from "@/server/queries/public";
import { FAQ_ITEMS } from "@/lib/marketing-data";
import { buildWhatsAppUrl } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const metadata: Metadata = {
  title: "Pertanyaan Umum (FAQ)",
  description:
    "Jawaban lengkap seputar pembuatan, revisi, masa aktif, dan pengiriman undangan digital Abadikan Momen.",
};

export default async function FaqPage() {
  const site = await getPublicSiteConfig();
  const waHref = buildWhatsAppUrl(
    `Halo ${site.brandName}, saya memiliki pertanyaan mengenai layanan undangan pernikahan digital.`,
    site.waNumber
  );

  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center">
        <p className="text-xs uppercase tracking-[0.24em] text-gold">
          Pusat Bantuan
        </p>
        <h1 className="mt-3 font-heading text-4xl font-semibold text-charcoal sm:text-5xl">
          Pertanyaan Umum
        </h1>
        <p className="mt-3 text-sm text-charcoal/75 sm:text-base">
          Temukan penjelasan singkat seputar alur pembuatan hingga pembagian
          tautan undangan pernikahan Anda.
        </p>
      </div>

      <Accordion type="single" collapsible className="mt-12 space-y-3.5">
        {FAQ_ITEMS.map((faq) => (
          <AccordionItem key={faq.id} value={faq.id}>
            <AccordionTrigger>{faq.question}</AccordionTrigger>
            <AccordionContent>{faq.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <div className="mt-12 rounded-2xl border border-gold/30 bg-sand/45 p-7 text-center">
        <h2 className="font-heading text-2xl font-semibold text-charcoal">
          Masih ada hal yang ingin ditanyakan?
        </h2>
        <p className="mt-1.5 text-sm text-charcoal/70">
          Tim kami siap membantu menjawab kebutuhan acara Anda setiap hari.
        </p>
        <div className="mt-5">
          <Button asChild>
            <a href={waHref} target="_blank" rel="noopener noreferrer">
              Hubungi via WhatsApp
            </a>
          </Button>
        </div>
      </div>
    </main>
  );
}
