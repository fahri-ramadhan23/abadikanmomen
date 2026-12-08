"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface CountdownTimerProps {
  targetDateIso: string | undefined;
  boxClassName?: string;
  numberClassName?: string;
  labelClassName?: string;
}

export function CountdownTimer({
  targetDateIso,
  boxClassName,
  numberClassName,
  labelClassName,
}: CountdownTimerProps) {
  const [remaining, setRemaining] = React.useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  React.useEffect(() => {
    if (!targetDateIso) return;
    const target = new Date(targetDateIso).getTime();
    if (Number.isNaN(target)) return;

    function update() {
      const diff = Math.max(0, target - Date.now());
      setRemaining({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    }

    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [targetDateIso]);

  const items = [
    { label: "Hari", value: remaining.days },
    { label: "Jam", value: remaining.hours },
    { label: "Menit", value: remaining.minutes },
    { label: "Detik", value: remaining.seconds },
  ];

  return (
    <div
      aria-label="Hitung mundur menuju hari pernikahan"
      className="mx-auto grid max-w-md grid-cols-4 gap-2.5 sm:gap-4"
    >
      {items.map((item) => (
        <div
          key={item.label}
          className={cn(
            "rounded-2xl border px-2 py-3.5 text-center",
            boxClassName
          )}
        >
          <p
            className={cn(
              "font-heading text-3xl font-semibold sm:text-4xl",
              numberClassName
            )}
          >
            {String(item.value).padStart(2, "0")}
          </p>
          <p
            className={cn(
              "mt-0.5 text-[11px] uppercase tracking-wider",
              labelClassName
            )}
          >
            {item.label}
          </p>
        </div>
      ))}
    </div>
  );
}
