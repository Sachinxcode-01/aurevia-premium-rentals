import type { Metadata } from "next";
import CookiesClient from "@/components/pages/CookiesClient";
import StructuredData from "@/components/seo/StructuredData";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo/structured-data";

const PAGE_TITLE = "Cookie Policy & Consent Preferences";
const PAGE_DESCRIPTION =
  "Details on essential, functional, and analytics cookies used by AUREVIA Premium Rentals and how to manage your consent settings.";

export const metadata: Metadata = buildMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/cookies",
});

export default function CookiesPage() {
  return (
    <>
      <StructuredData
        nodes={[
          buildWebPageSchema({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/cookies",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Cookie Policy", path: "/cookies" },
          ]),
        ]}
      />
      <CookiesClient />
    </>
  );
}
