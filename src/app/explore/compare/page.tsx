import type { Metadata } from "next";
import CompareClient from "@/components/pages/CompareClient";
import StructuredData from "@/components/seo/StructuredData";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo/structured-data";

const PAGE_TITLE = "Compare Cameras & Rental Equipment Side-by-Side";
const PAGE_DESCRIPTION =
  "Side-by-side specification comparison for full-frame mirrorless cameras and production gear at AUREVIA: sensor resolution, 8K video, ISO range, IBIS, and daily INR rates.";

export const metadata: Metadata = buildMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/explore/compare",
});

export default function ComparePage() {
  return (
    <>
      <StructuredData
        nodes={[
          buildWebPageSchema({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/explore/compare",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Explore Gear", path: "/explore" },
            { name: "Compare Equipment", path: "/explore/compare" },
          ]),
        ]}
      />
      <CompareClient />
    </>
  );
}
