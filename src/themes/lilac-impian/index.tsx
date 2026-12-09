"use client";

import type { ThemeComponentProps } from "@/themes/types";
import { ColorfulSuiteTheme } from "@/themes/colorful-suite";

export function LilacImpianTheme(props: ThemeComponentProps) {
  return <ColorfulSuiteTheme {...props} variant="pastel-pill" />;
}
