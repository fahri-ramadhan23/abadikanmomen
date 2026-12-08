"use client";

import type { ThemeComponentProps } from "@/themes/types";
import { ColorfulSuiteTheme } from "@/themes/colorful-suite";

export function TerracottaSenjaTheme(props: ThemeComponentProps) {
  return <ColorfulSuiteTheme {...props} variant="sunset-arch" />;
}
