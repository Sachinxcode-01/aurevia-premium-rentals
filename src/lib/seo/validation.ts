import type { Metadata } from "next";
import type { SeoValidationIssue, SeoValidationResult } from "@/types/seo";
import type { JsonLdNode } from "./structured-data";

/**
 * Validates Next.js Metadata objects for completeness, uniqueness helpers,
 * and canonical URL formatting.
 */
export function validateMetadataRecord(
  path: string,
  metadata: Metadata
): SeoValidationResult {
  const issues: SeoValidationIssue[] = [];

  const rawTitle =
    typeof metadata.title === "string"
      ? metadata.title
      : metadata.title && typeof metadata.title === "object" && "absolute" in metadata.title
      ? metadata.title.absolute
      : metadata.title && typeof metadata.title === "object" && "default" in metadata.title
      ? metadata.title.default
      : "";

  if (!rawTitle || rawTitle.trim().length < 10) {
    issues.push({
      level: "error",
      code: "MISSING_OR_SHORT_TITLE",
      message: `Title for "${path}" is missing or too short (${rawTitle.length} chars).`,
      target: path,
    });
  } else if (rawTitle.length > 75) {
    issues.push({
      level: "warning",
      code: "LONG_TITLE",
      message: `Title for "${path}" exceeds 75 chars (${rawTitle.length} chars).`,
      target: path,
    });
  }

  const desc = metadata.description || "";
  if (!desc || desc.trim().length < 50) {
    issues.push({
      level: "error",
      code: "MISSING_OR_SHORT_DESCRIPTION",
      message: `Description for "${path}" is missing or under 50 chars.`,
      target: path,
    });
  } else if (desc.length > 170) {
    issues.push({
      level: "warning",
      code: "LONG_DESCRIPTION",
      message: `Description for "${path}" exceeds 170 chars (${desc.length} chars).`,
      target: path,
    });
  }

  const isNoIndex =
    typeof metadata.robots === "object" &&
    metadata.robots !== null &&
    "index" in metadata.robots &&
    metadata.robots.index === false;

  const canonical =
    typeof metadata.alternates?.canonical === "string"
      ? metadata.alternates.canonical
      : "";

  if (!isNoIndex && !canonical) {
    issues.push({
      level: "error",
      code: "MISSING_CANONICAL",
      message: `Indexable route "${path}" is missing a canonical URL.`,
      target: path,
    });
  }

  if (canonical && !/^https:\/\//i.test(canonical)) {
    issues.push({
      level: "error",
      code: "INVALID_CANONICAL_PROTOCOL",
      message: `Canonical URL "${canonical}" must use HTTPS.`,
      target: path,
    });
  }

  if ("keywords" in metadata && metadata.keywords) {
    issues.push({
      level: "warning",
      code: "OBSOLETE_META_KEYWORDS",
      message: `Route "${path}" still defines obsolete meta keywords.`,
      target: path,
    });
  }

  return {
    valid: issues.every((i) => i.level !== "error"),
    issues,
  };
}

/**
 * Validates a Schema.org JSON-LD graph or node for syntax, required fields,
 * and rental semantics compliance.
 */
export function validateJsonLdGraph(payload: JsonLdNode): SeoValidationResult {
  const issues: SeoValidationIssue[] = [];

  if (payload["@context"] !== "https://schema.org") {
    issues.push({
      level: "error",
      code: "INVALID_CONTEXT",
      message: "JSON-LD @context must equal https://schema.org.",
    });
  }

  const nodes: JsonLdNode[] = Array.isArray(payload["@graph"])
    ? (payload["@graph"] as JsonLdNode[])
    : [payload];

  if (nodes.length === 0) {
    issues.push({
      level: "error",
      code: "EMPTY_GRAPH",
      message: "JSON-LD @graph contains zero nodes.",
    });
  }

  for (const node of nodes) {
    const rawType = node["@type"];
    const types = Array.isArray(rawType) ? rawType : [rawType];

    if (!rawType || types.length === 0) {
      issues.push({
        level: "error",
        code: "MISSING_TYPE",
        message: "JSON-LD node is missing @type.",
      });
      continue;
    }

    if (types.includes("Product")) {
      if (!node.name) {
        issues.push({ level: "error", code: "PRODUCT_NO_NAME", message: "Product node missing name." });
      }
      const offers = node.offers as JsonLdNode | undefined;
      if (!offers) {
        issues.push({ level: "error", code: "PRODUCT_NO_OFFERS", message: "Product node missing offers." });
      } else {
        if (offers.businessFunction !== "http://purl.org/goodrelations/v1#LeaseOut") {
          issues.push({
            level: "error",
            code: "OFFER_NOT_LEASE_OUT",
            message: "Rental Offer must declare GoodRelations LeaseOut businessFunction.",
          });
        }
        if (offers.priceCurrency !== "INR") {
          issues.push({
            level: "error",
            code: "OFFER_CURRENCY",
            message: "Rental Offer priceCurrency must be INR.",
          });
        }
      }
      const agg = node.aggregateRating as JsonLdNode | undefined;
      if (agg && (!agg.reviewCount || Number(agg.reviewCount) <= 0)) {
        issues.push({
          level: "error",
          code: "INVALID_AGGREGATE_RATING",
          message: "AggregateRating must not appear without positive reviewCount.",
        });
      }
    }

    if (types.includes("LocalBusiness")) {
      if (!node.name || !node.telephone || !node.address) {
        issues.push({
          level: "error",
          code: "LOCAL_BUSINESS_INCOMPLETE",
          message: "LocalBusiness requires name, telephone, and address.",
        });
      }
    }

    if (types.includes("FAQPage")) {
      const mainEntity = node.mainEntity as JsonLdNode[] | undefined;
      if (!Array.isArray(mainEntity) || mainEntity.length === 0) {
        issues.push({
          level: "error",
          code: "FAQ_EMPTY",
          message: "FAQPage mainEntity must contain at least one Question.",
        });
      }
    }

    if (types.includes("BreadcrumbList")) {
      const elements = node.itemListElement as JsonLdNode[] | undefined;
      if (!Array.isArray(elements) || elements.length === 0) {
        issues.push({
          level: "error",
          code: "BREADCRUMB_EMPTY",
          message: "BreadcrumbList must contain at least one ListItem.",
        });
      }
    }
  }

  return {
    valid: issues.every((i) => i.level !== "error"),
    issues,
  };
}
