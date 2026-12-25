"use client";

import * as React from "react";
import Image from "next/image";
import { Check, Copy } from "lucide-react";
import type { ThemeStyleTokens } from "@/themes/types";
import { cn } from "@/lib/utils";

interface GiftAccountItem {
  id: string;
  type: "BANK" | "EWALLET";
  provider: string;
  accountName: string;
  accountNumber: string;
  qrUrl: string | null;
}

export function GiftCards({
  accounts,
  tokens,
}: {
  accounts: GiftAccountItem[];
  tokens: ThemeStyleTokens;
}) {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  if (accounts.length === 0) return null;

  async function copyNumber(id: string, number: string) {
    try {
      await navigator.clipboard.writeText(number);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2400);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <div className="mx-auto grid max-w-2xl gap-4 sm:grid-cols-2">
      {accounts.map((acc) => {
        const isCopied = copiedId === acc.id;
        const isPhysicalGift =
          /alamat|kado|paket|rumah/i.test(acc.provider);
        return (
          <div key={acc.id} className={cn("p-6 text-center", tokens.cardClass)}>
            <span className={cn("inline-block px-3 py-0.5 text-[11px]", tokens.badgeClass)}>
              {isPhysicalGift
                ? "Kirim Kado Fisik"
                : acc.type === "EWALLET"
                  ? "Dompet Digital"
                  : "Transfer Bank"}
            </span>
            <p className="mt-3 font-heading text-2xl font-semibold">
              {acc.provider}
            </p>
            <p
              className={cn(
                "mt-2 font-semibold",
                isPhysicalGift
                  ? "text-sm leading-relaxed"
                  : "font-mono text-base tracking-wider"
              )}
            >
              {acc.accountNumber}
            </p>
            <p className="mt-1 text-xs opacity-75">
              {isPhysicalGift ? `Penerima: ${acc.accountName}` : `a.n. ${acc.accountName}`}
            </p>

            {acc.qrUrl ? (
              <div className="relative mx-auto mt-4 h-32 w-32 overflow-hidden rounded-xl border border-gold/25 bg-white p-2">
                <Image
                  src={acc.qrUrl}
                  alt={`Kode QR ${acc.provider}`}
                  fill
                  sizes="128px"
                  className="object-contain"
                />
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => void copyNumber(acc.id, acc.accountNumber)}
              className={cn(
                "mt-5 inline-flex h-10 items-center justify-center gap-2 px-4 text-xs font-medium transition-colors",
                tokens.outlineButtonClass
              )}
            >
              {isCopied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  {isPhysicalGift ? "Alamat Tersalin" : "Nomor Tersalin"}
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  {isPhysicalGift ? "Salin Alamat Kado" : "Salin Nomor Rekening"}
                </>
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}
