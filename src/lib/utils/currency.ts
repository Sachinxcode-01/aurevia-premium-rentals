import { BUSINESS_CONFIG } from "@/config/business";

/**
 * Formats a numeric amount in Indian Rupees (INR) using en-IN grouping.
 */
export function formatINR(amount: number, options?: { decimals?: number }): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const decimals = options?.decimals ?? 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: BUSINESS_CONFIG.pricing.currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

/**
 * Converts a Date or ISO timestamp into YYYY-MM-DD in Asia/Kolkata.
 */
export function toISTDateKey(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/**
 * Returns today's YYYY-MM-DD date string in the Asia/Kolkata business timezone.
 */
export function getTodayIST(): string {
  return toISTDateKey(new Date());
}
