import React from "react";
import type { JsonLdNode } from "@/lib/seo/structured-data";

interface JsonLdProps {
  data: JsonLdNode;
}

/**
 * Safely embeds Schema.org JSON-LD by escaping `<` characters to prevent script breakout.
 */
export default function JsonLd({ data }: JsonLdProps) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
