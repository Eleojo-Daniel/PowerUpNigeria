// Consistent naira formatting. Example: formatNaira(1500000) -> "₦1,500,000"
export function formatNaira(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

// Capacity helpers. formatKw(3000) -> "3 kW", formatKwh(4800) -> "4.8 kWh"
export const formatKw = (w: number) => `${+(w / 1000).toFixed(1)} kW`;
export const formatKwh = (wh: number) => `${+(wh / 1000).toFixed(1)} kWh`;

// Consistent date format. formatDate("2026-12-04") -> "4 Dec 2026"
export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));