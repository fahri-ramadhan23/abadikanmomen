import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { Providers } from "@/components/providers";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/constants";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Undangan Pernikahan Digital Elegan`,
    template: `%s | ${SITE_NAME}`,
  },
  description: `${SITE_TAGLINE} Buat undangan pernikahan digital hangat, responsif, dan berkelas dalam hitungan menit.`,
  openGraph: {
    title: `${SITE_NAME} — Undangan Pernikahan Digital`,
    description: SITE_TAGLINE,
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "id_ID",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-xl focus:bg-deep-green focus:px-4 focus:py-2.5 focus:text-xs focus:font-medium focus:text-ivory focus:shadow-soft"
        >
          Lewati ke konten utama
        </a>
        <Providers>
          <div id="main-content" className="flex min-h-screen flex-1 flex-col">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
