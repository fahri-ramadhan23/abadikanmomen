"use client";

import type { ThemeComponentProps } from "@/themes/types";
import { ColorfulSuiteTheme } from "@/themes/colorful-suite";

export function MaroonMahkotaTheme(props: ThemeComponentProps) {
  return <ColorfulSuiteTheme {...props} variant="keraton-ornate" />;
}
