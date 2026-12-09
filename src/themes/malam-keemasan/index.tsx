"use client";

import type { ThemeComponentProps } from "@/themes/types";
import { ColorfulSuiteTheme } from "@/themes/colorful-suite";

export function MalamKeemasanTheme(props: ThemeComponentProps) {
  return <ColorfulSuiteTheme {...props} variant="ballroom-dark" />;
}
