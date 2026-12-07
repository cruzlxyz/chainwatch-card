/** Number and time formatting helpers. */

const UNITS: [number, string][] = [
  [1e12, "T"],
  [1e9, "B"],
  [1e6, "M"],
  [1e3, "K"],
];

/**
 * 11_760_000_000 -> "$11.76B" · 47.65 -> "$47.65" · 0.00000012 -> "$0.00000012"
 *
 * Prices below one cent keep two *significant* digits instead of rounding to
 * "$0.00" — memecoins and small-cap tokens are the common case on a crypto card.
 */
export function formatUsd(value: number | null | undefined, decimals = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  for (const [size, suffix] of UNITS) {
    if (abs >= size) return `$${(value / size).toFixed(decimals)}${suffix}`;
  }
  if (abs >= 100) return `$${value.toFixed(0)}`;
  if (abs >= 0.01) return `$${value.toFixed(decimals)}`;
  if (abs === 0) return "$0.00";

  // Two significant digits, never exponential notation.
  const exponent = Math.floor(Math.log10(abs));
  const digits = Math.min(Math.max(1 - exponent, 2), 12);
  return `$${value.toFixed(digits)}`;
}

/** 2.0915 -> "+2.09%" · -0.02 (1 dp) -> "0.0%" (never "-0.0%") */
export function formatChange(value: number | null | undefined, decimals = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  const rounded = Number(value.toFixed(decimals));
  const sign = rounded > 0 ? "+" : "";
  return `${sign}${rounded.toFixed(decimals)}%`;
}

/** 1796601600 -> "just now" / "4 min ago" / "2 h ago" */
export function formatAgo(timestamp: number): string {
  const seconds = Math.max(0, Math.round((Date.now() - timestamp) / 1000));
  if (seconds < 45) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.round(hours / 24)} d ago`;
}

/** Compact price for tight heatmap tiles: $47.7k · $1.52 · $0.000021 */
export function formatUsdCompact(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  if (abs >= 1000) return `$${(value / 1000).toFixed(1)}k`;
  if (abs >= 10) return `$${value.toFixed(0)}`;
  if (abs >= 1) return `$${value.toFixed(value >= 9.995 ? 1 : 2)}`;
  if (abs >= 0.01) return `$${value.toFixed(3)}`;
  if (abs === 0) return "$0.00";
  const exponent = Math.floor(Math.log10(abs));
  return `$${value.toFixed(Math.min(Math.max(1 - exponent, 2), 8))}`;
}
