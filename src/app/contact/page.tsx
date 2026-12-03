import type { Metadata } from "next";
import ContactClient from "@/components/pages/ContactClient";
import StructuredData from "@/components/seo/StructuredData";
import { buildMetadata } from "@/lib/seo/metadata";
import { SEO_CONFIG } from "@/lib/seo/config";
import {
  buildBreadcrumbSchema,
  buildWebPageSchema,
} from "@/lib/seo/structured-data";

const PAGE_TITLE = "Contact Studio Vault & Location in Gadag";
const PAGE_DESCRIPTION =
  "Contact AUREVIA Premium Rentals in Gadag, Karnataka. Studio address at Javalli Galli, Gadag Main Road, phone +91 96869 09048, email, and WhatsApp booking support.";

export const metadata: Metadata = buildMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <StructuredData
        nodes={[
          {
            ...buildWebPageSchema({
              title: PAGE_TITLE,
              description: PAGE_DESCRIPTION,
              path: "/contact",
              type: "ContactPage",
            }),
            mainEntity: {
              "@id": `${SEO_CONFIG.siteUrl}${SEO_CONFIG.ids.localBusiness}`,
            },
          },
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Contact", path: "/contact" },
          ]),
        ]}
      />
      <ContactClient />
    </>
  );
}
