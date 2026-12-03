import type { Metadata } from "next";
import ExploreClient from "@/components/pages/ExploreClient";
import StructuredData from "@/components/seo/StructuredData";
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from "@/lib/db/mockData";
import { db } from "@/lib/db/store";
import { buildMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildOfferCatalogSchema,
  buildWebPageSchema,
} from "@/lib/seo/structured-data";

export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: "Rent Cameras, Lenses & Cinema Gear in Gadag",
  description:
    "Browse calibrated mirrorless cameras, cinema bodies, lenses, stabilizers, and lighting available for daily and weekly rent at AUREVIA in Gadag, Karnataka.",
  path: "/explore",
});

export default async function ExplorePage() {
  const [productsRes, categoriesRes] = await Promise.allSettled([
    db.getProducts(),
    db.getCategories(),
  ]);

  const products =
    productsRes.status === "fulfilled" && productsRes.value.length > 0
      ? productsRes.value.filter((p) => !p.isArchived)
      : MOCK_PRODUCTS;

  const categories =
    categoriesRes.status === "fulfilled" && categoriesRes.value.length > 0
      ? categoriesRes.value
      : MOCK_CATEGORIES;

  return (
    <>
      <StructuredData
        nodes={[
          buildWebPageSchema({
            title: "Rent Cameras, Lenses & Cinema Gear in Gadag",
            description:
              "Browse calibrated mirrorless cameras, cinema bodies, lenses, stabilizers, and lighting available for rent in Gadag, Karnataka.",
            path: "/explore",
            type: "CollectionPage",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Explore Gear", path: "/explore" },
          ]),
          buildOfferCatalogSchema(
            products,
            "AUREVIA Camera & Cinema Equipment Rental Catalog",
            "/explore"
          ),
        ]}
      />
      <ExploreClient initialProducts={products} categories={categories} />
    </>
  );
}
