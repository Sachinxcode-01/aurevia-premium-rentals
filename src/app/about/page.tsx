import type { Metadata } from "next";
import AboutClient from "@/components/pages/AboutClient";
import StructuredData from "@/components/seo/StructuredData";
import { buildMetadata } from "@/lib/seo/metadata";
import { SEO_CONFIG } from "@/lib/seo/config";
import {
  buildBreadcrumbSchema,
  buildWebPageSchema,
} from "@/lib/seo/structured-data";

const PAGE_TITLE = "About AUREVIA Premium Rentals | Gadag Studio Vault";
const PAGE_DESCRIPTION =
  "Learn about AUREVIA Premium Rentals founded by Prem Mundargi in Gadag, Karnataka. Calibrated camera bodies, optics, inspection standards, and regional dispatch.";

export const metadata: Metadata = buildMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <StructuredData
        nodes={[
          {
            ...buildWebPageSchema({
              title: PAGE_TITLE,
              description: PAGE_DESCRIPTION,
              path: "/about",
              type: "AboutPage",
            }),
            mainEntity: {
              "@id": `${SEO_CONFIG.siteUrl}${SEO_CONFIG.ids.organization}`,
            },
          },
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
        ]}
      />
      <AboutClient />
    </>
  );
}
