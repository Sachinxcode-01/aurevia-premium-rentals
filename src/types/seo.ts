/**
 * Centralized TypeScript types for AUREVIA's SEO, GEO, AEO, and Local SEO infrastructure.
 */

export type SeoRobotsPolicy = {
  index: boolean;
  follow: boolean;
  noarchive?: boolean;
  nosnippet?: boolean;
};

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface FaqItem {
  id?: string;
  question: string;
  answer: string;
  category?: string;
}

export interface MetadataOptions {
  /** Page-specific title (formatted with layout template unless absoluteTitle is true). */
  title?: string;
  /** Bypass layout title template when exact title formatting is required. */
  absoluteTitle?: string;
  /** Concise, factual meta description (recommended 120–160 characters). */
  description: string;
  /** Relative route path starting with `/` (e.g., `/explore`, `/gear/canon-eos-r5`). */
  path: string;
  /** Open Graph content type. */
  type?: "website" | "article";
  /** Prevent search engine indexing (sets noindex, omits canonical). */
  noIndex?: boolean;
  /** Prevent search engines from following links on the page. */
  noFollow?: boolean;
  /** Optional custom Open Graph / Twitter image path or absolute URL. */
  image?: string;
  /** Accessible alt text for the sharing image. */
  imageAlt?: string;
  /** ISO date strings for article/guide pages. */
  publishedTime?: string;
  modifiedTime?: string;
}

export interface ServiceAreaConfig {
  slug: string;
  city: string;
  alternateNames?: string[];
  state: string;
  regionLabel: string;
  isPrimaryHub: boolean;
  pickupAvailable: boolean;
  deliveryFeeInr: number;
  expressDeliveryFeeInr?: number;
  deliveryEta: string;
  headline: string;
  summary: string;
  coverageDetails: string[];
  pickupNotes: string;
  popularUseCases: string[];
  faqs: FaqItem[];
}

export interface RentalGuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface RentalGuide {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  category: string;
  readingTimeMinutes: number;
  publishedAt: string;
  updatedAt: string;
  quickAnswer: string;
  sections: RentalGuideSection[];
  checklist?: string[];
  comparisonRows?: Array<{
    metric: string;
    optionALabel?: string;
    optionA: string;
    optionBLabel?: string;
    optionB: string;
  }>;
  faqs: FaqItem[];
  relatedGearSlugs: string[];
  relatedCategorySlugs: string[];
}

export interface SeoValidationIssue {
  level: "error" | "warning";
  code: string;
  message: string;
  target?: string;
}

export interface SeoValidationResult {
  valid: boolean;
  issues: SeoValidationIssue[];
}
