import type { Metadata } from "next";
import LicensesClient from "@/components/pages/LicensesClient";
import StructuredData from "@/components/seo/StructuredData";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo/structured-data";

const PAGE_TITLE = "Open-Source Licences & Software Acknowledgements";
const PAGE_DESCRIPTION =
  "Open-source software licences, third-party library attributions, and copyright notices for the AUREVIA Premium Rentals platform.";

export const metadata: Metadata = buildMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/licenses",
});

export default function LicensesPage() {
  return (
    <>
      <StructuredData
        nodes={[
          buildWebPageSchema({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/licenses",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Open-Source Licences", path: "/licenses" },
          ]),
        ]}
      />
      <LicensesClient />
    </>
  );
}
