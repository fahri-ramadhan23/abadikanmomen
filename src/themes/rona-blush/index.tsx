"use client";

import type { ThemeComponentProps } from "@/themes/types";
import { ColorfulSuiteTheme } from "@/themes/colorful-suite";

export function RonaBlushTheme(props: ThemeComponentProps) {
  return <ColorfulSuiteTheme {...props} variant="arch-floral" />;
}
