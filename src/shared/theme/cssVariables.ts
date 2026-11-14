import type { CSSProperties } from "react";
import { colors } from "./colors";
import { typography } from "./typography";

const toKebabCase = (value: string) =>
  value.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();

export const themeCssVariables = {
  ...Object.fromEntries(
    Object.entries(colors).map(([name, value]) => [
      `--theme-${toKebabCase(name)}`,
      value,
    ]),
  ),
  "--theme-font-family": typography.fontFamily,
} as CSSProperties;