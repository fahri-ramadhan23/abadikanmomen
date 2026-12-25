"use client";

import type { ThemeComponentProps } from "@/themes/types";
import { ColorfulSuiteTheme } from "@/themes/colorful-suite";

export function SundaMelatiTheme(props: ThemeComponentProps) {
  return <ColorfulSuiteTheme {...props} variant="arch-floral" />;
}
