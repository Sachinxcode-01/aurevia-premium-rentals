import React from "react";
import Link from "next/link";
import type { BreadcrumbItem } from "@/types/seo";
import { buildBreadcrumbSchema } from "@/lib/seo/structured-data";
import JsonLd from "./JsonLd";

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
  includeSchema?: boolean;
}

/**
 * Accessible, crawlable breadcrumb navigation with optional BreadcrumbList JSON-LD.
 */
export default function Breadcrumbs({
  items,
  className = "",
  includeSchema = false,
}: BreadcrumbsProps) {
  if (!items || items.length === 0) return null;

  return (
    <>
      {includeSchema && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            ...buildBreadcrumbSchema(items),
          }}
        />
      )}
      <nav
        aria-label="Breadcrumb"
        className={`text-xs text-muted-gray uppercase tracking-widest font-mono ${className}`}
      >
        <ol className="flex flex-wrap items-center gap-2">
          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            return (
              <li key={item.path} className="inline-flex items-center gap-2">
                {idx > 0 && <span aria-hidden="true">/</span>}
                {isLast ? (
                  <span aria-current="page" className="text-gold-champagne font-medium">
                    {item.name}
                  </span>
                ) : (
                  <Link
                    href={item.path}
                    className="hover:text-gold-champagne transition-colors"
                  >
                    {item.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
