import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl, DEFAULT_WA_NUMBER, SITE_NAME } from "@/lib/constants";

interface FloatingWhatsAppProps {
  waNumber?: string;
  message?: string;
}

export function FloatingWhatsApp({
  waNumber = DEFAULT_WA_NUMBER,
  message = `Halo ${SITE_NAME}, saya tertarik membuat undangan pernikahan digital.`,
}: FloatingWhatsAppProps) {
  const href = buildWhatsAppUrl(message, waNumber);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Hubungi kami melalui WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-gold/40 bg-deep-green px-4 py-3 text-xs font-medium text-ivory shadow-soft transition-transform hover:-translate-y-0.5 hover:bg-deep-green/95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
    >
      <MessageCircle className="h-4 w-4 text-gold" aria-hidden="true" />
      <span className="hidden sm:inline">Tanya via WhatsApp</span>
    </a>
  );
}
