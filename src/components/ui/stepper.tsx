"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepItem {
  id: number;
  title: string;
  shortTitle?: string;
}

export interface StepperProps {
  steps: StepItem[];
  currentStep: number;
  onStepClick?: (stepId: number) => void;
}

export function Stepper({ steps, currentStep, onStepClick }: StepperProps) {
  const activeIndex = steps.findIndex((s) => s.id === currentStep);
  const progressPercent =
    steps.length > 1 ? Math.round(((activeIndex + 1) / steps.length) * 100) : 100;

  return (
    <nav aria-label="Tahapan pembuatan undangan" className="w-full">
      <div className="mb-3 flex items-center justify-between text-xs text-charcoal/70 md:hidden">
        <span>
          Langkah {activeIndex + 1} dari {steps.length}:{" "}
          <strong className="text-charcoal">
            {steps[activeIndex]?.title}
          </strong>
        </span>
        <span>{progressPercent}%</span>
      </div>
      <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-sand md:hidden">
        <div
          className="h-full rounded-full bg-gold transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <ol className="hidden grid-cols-4 gap-2 md:grid xl:grid-cols-8">
        {steps.map((step, index) => {
          const isCompleted = index < activeIndex;
          const isCurrent = step.id === currentStep;
          return (
            <li key={step.id}>
              <button
                type="button"
                onClick={() => onStepClick?.(step.id)}
                disabled={!onStepClick}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
                  isCurrent
                    ? "border-gold bg-white font-semibold text-charcoal shadow-sm"
                    : isCompleted
                      ? "border-deep-green/25 bg-sand/55 text-charcoal hover:bg-sand"
                      : "border-gold/20 bg-white/50 text-charcoal/60 hover:bg-sand/40"
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px]",
                    isCurrent
                      ? "bg-gold text-ivory"
                      : isCompleted
                        ? "bg-deep-green text-ivory"
                        : "bg-sand text-charcoal/70"
                  )}
                >
                  {isCompleted ? <Check className="h-3 w-3" /> : index + 1}
                </span>
                <span className="truncate">{step.shortTitle ?? step.title}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
