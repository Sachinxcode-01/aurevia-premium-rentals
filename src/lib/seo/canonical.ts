import { SEO_CONFIG } from "./config";

/**
 * Normalizes a site base URL without a trailing slash.
 */
export function normalizeBaseUrl(rawUrl?: string): string {
  const value = (rawUrl || SEO_CONFIG.siteUrl).trim();
  return value.replace(/\/+$/, "");
}

/**
 * Normalizes a route path so it always starts with `/` and drops trailing slashes (except root `/`).
 */
export function normalizeRoutePath(path: string): string {
  const withoutHashOrQuery = path.split("#")[0]?.split("?")[0] || "/";
  const prefixed = withoutHashOrQuery.startsWith("/")
    ? withoutHashOrQuery
    : `/${withoutHashOrQuery}`;
  if (prefixed === "/") return "/";
  return prefixed.replace(/\/+$/, "");
}

/**
 * Builds a clean, self-referencing canonical URL with query parameters stripped.
 */
export function buildCanonicalUrl(path: string = "/", baseUrl?: string): string {
  const base = normalizeBaseUrl(baseUrl);
  const cleanPath = normalizeRoutePath(path);
  return cleanPath === "/" ? base : `${base}${cleanPath}`;
}

/**
 * Resolves a relative asset path or external URL to an absolute HTTPS URL.
 */
export function resolveAbsoluteAssetUrl(pathOrUrl: string, baseUrl?: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const base = normalizeBaseUrl(baseUrl);
  const clean = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${base}${clean}`;
}

/**
 * Checks whether the current deployment is a Vercel preview or non-canonical host.
 * Used to attach X-Robots-Tag: noindex, nofollow on staging/preview deployments.
 */
export function isNonProductionIndexableEnvironment(host?: string | null): boolean {
  if (process.env.VERCEL_ENV === "preview") {
    return true;
  }
  if (!host) return false;

  const cleanHost = host.split(":")[0]?.toLowerCase() || "";
  if (cleanHost === "localhost" || cleanHost === "127.0.0.1") {
    return false;
  }

  try {
    const canonicalHost = new URL(SEO_CONFIG.siteUrl).hostname.toLowerCase();
    return cleanHost !== canonicalHost;
  } catch {
    return false;
  }
}
