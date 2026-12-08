"use client";

import type { ThemeComponentProps } from "@/themes/types";
import { ColorfulSuiteTheme } from "@/themes/colorful-suite";

export function BiruSamudraTheme(props: ThemeComponentProps) {
  return <ColorfulSuiteTheme {...props} variant="coastal-card" />;
}
