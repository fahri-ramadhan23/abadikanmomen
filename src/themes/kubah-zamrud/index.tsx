"use client";

import type { ThemeComponentProps } from "@/themes/types";
import { ColorfulSuiteTheme } from "@/themes/colorful-suite";

export function KubahZamrudTheme(props: ThemeComponentProps) {
  return <ColorfulSuiteTheme {...props} variant="mihrab-arch" />;
}
