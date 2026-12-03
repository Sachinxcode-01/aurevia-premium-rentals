/**
 * Centralized crawling & indexing rules shared between `src/app/robots.ts`,
 * `src/proxy.ts` (X-Robots-Tag enforcement), and automated SEO tests.
 *
 * Note: robots.txt controls crawler access only and is never treated as a
 * security mechanism; sensitive routes also enforce auth & noindex headers.
 */

export const PRIVATE_DISALLOW_PATHS = [
  "/api/",
  "/dashboard",
  "/admin",
  "/cart",
  "/checkout",
  "/booking",
  "/kyc",
  "/verify",
  "/return/booking",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/profile",
  "/notifications",
] as const;

/**
 * Query-parameterized catalog states that duplicate indexable category/product URLs.
 */
export const DUPLICATE_QUERY_DISALLOW = [
  "/explore?*",
] as const;

export const SEARCH_ENGINE_BOTS = [
  "Googlebot",
  "Googlebot-Image",
  "Bingbot",
  "Applebot",
] as const;

/**
 * Live search / answer-engine retrieval bots (distinct from AI model training crawlers).
 */
export const AI_SEARCH_BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Claude-SearchBot",
] as const;

/**
 * AI model training crawlers governed separately from search discovery bots.
 * Controlled via `ALLOW_AI_TRAINING_CRAWLERS=true` if the owner ever opts in.
 */
export const AI_TRAINING_BOTS = [
  "GPTBot",
  "CCBot",
  "Google-Extended",
  "Bytespider",
  "ClaudeBot",
  "Meta-ExternalAgent",
] as const;

export function isPrivateNoIndexPath(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  return PRIVATE_DISALLOW_PATHS.some((prefix) => {
    const cleanPrefix = prefix.replace(/\/+$/, "");
    return normalized === cleanPrefix || normalized.startsWith(`${cleanPrefix}/`);
  });
}

export function shouldAllowAiTrainingCrawlers(): boolean {
  return process.env.ALLOW_AI_TRAINING_CRAWLERS === "true";
}
