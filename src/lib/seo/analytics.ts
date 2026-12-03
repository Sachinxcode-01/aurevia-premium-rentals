/**
 * Privacy-conscious SEO, conversion, and AI-search referral analytics utilities.
 * Respects CookieConsentBanner preferences stored in `aurevia_cookie_consent_v1`.
 */

export type SeoEventName =
  | "equipment_view"
  | "equipment_search"
  | "availability_check"
  | "rental_enquiry"
  | "whatsapp_click"
  | "booking_initiated"
  | "booking_completed"
  | "ai_referral_detected"
  | "organic_search_landing"
  | "web_vital";

const AI_REFERRER_PATTERNS: Array<{ pattern: RegExp; engine: string }> = [
  { pattern: /chatgpt\.com|chat\.openai\.com/i, engine: "ChatGPT" },
  { pattern: /perplexity\.ai/i, engine: "Perplexity" },
  { pattern: /gemini\.google\.com|bard\.google\.com/i, engine: "Gemini" },
  { pattern: /copilot\.microsoft\.com|bing\.com\/chat/i, engine: "Microsoft Copilot" },
  { pattern: /claude\.ai/i, engine: "Claude" },
];

const SEARCH_REFERRER_PATTERNS: Array<{ pattern: RegExp; engine: string }> = [
  { pattern: /google\./i, engine: "Google" },
  { pattern: /bing\.com/i, engine: "Bing" },
  { pattern: /duckduckgo\.com/i, engine: "DuckDuckGo" },
  { pattern: /search\.yahoo\.com/i, engine: "Yahoo" },
];

export function hasAnalyticsConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem("aurevia_cookie_consent_v1");
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { analytics?: boolean };
    return parsed.analytics === true;
  } catch {
    return false;
  }
}

export function classifyReferrer(referrerUrl: string): {
  channel: "ai_search" | "organic_search" | "referral" | "direct";
  source: string;
} {
  if (!referrerUrl) {
    return { channel: "direct", source: "direct" };
  }
  for (const entry of AI_REFERRER_PATTERNS) {
    if (entry.pattern.test(referrerUrl)) {
      return { channel: "ai_search", source: entry.engine };
    }
  }
  for (const entry of SEARCH_REFERRER_PATTERNS) {
    if (entry.pattern.test(referrerUrl)) {
      return { channel: "organic_search", source: entry.engine };
    }
  }
  return { channel: "referral", source: "external" };
}

/**
 * Dispatches anonymized SEO/conversion events to GA4 (`window.gtag`) when configured
 * and consented, without ever sending PII (names, emails, phones, booking IDs).
 */
export function trackSeoEvent(
  eventName: SeoEventName,
  params: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === "undefined") return;
  if (!hasAnalyticsConsent()) return;

  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag === "function") {
    gtag("event", eventName, {
      ...params,
      transport_type: "beacon",
    });
  }
}
