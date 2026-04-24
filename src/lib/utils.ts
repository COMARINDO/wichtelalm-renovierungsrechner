import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const euroFormatter = new Intl.NumberFormat("de-AT", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("de-AT", {
  maximumFractionDigits: 1,
});

const integerFormatter = new Intl.NumberFormat("de-AT", {
  maximumFractionDigits: 0,
});

export function formatEuro(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return "—";
  return euroFormatter.format(Math.round(value));
}

export function formatEuroRange(
  low: number | null | undefined,
  high: number | null | undefined
): string {
  if (low == null || high == null) return "—";
  return `${formatEuro(low)} – ${formatEuro(high)}`;
}

export function formatNumber(value: number | null | undefined, unit = ""): string {
  if (value == null || Number.isNaN(value)) return "—";
  const suffix = unit ? ` ${unit}` : "";
  return `${numberFormatter.format(value)}${suffix}`;
}

export function formatInt(value: number | null | undefined, unit = ""): string {
  if (value == null || Number.isNaN(value)) return "—";
  const suffix = unit ? ` ${unit}` : "";
  return `${integerFormatter.format(Math.round(value))}${suffix}`;
}

export function formatArea(value: number | null | undefined): string {
  return formatNumber(value, "m²");
}

export function formatPercent(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return "—";
  return `${numberFormatter.format(value * 100)} %`;
}
