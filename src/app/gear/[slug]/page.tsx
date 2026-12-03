import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db/store";
import { MOCK_BRANDS, MOCK_CATEGORIES } from "@/lib/db/mockData";
import GearClientDetails from "@/components/features/gear/GearClientDetails";
import StructuredData from "@/components/seo/StructuredData";
import { buildProductMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildProductSchema,
  buildWebPageSchema,
} from "@/lib/seo/structured-data";

export const revalidate = 300;

interface GearPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: GearPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await db.getProductBySlug(slug);

  if (!product || product.isArchived) {
    notFound();
  }

  return buildProductMetadata(product);
}

export default async function GearDetailsPage({ params }: GearPageProps) {
  const { slug } = await params;
  const product = await db.getProductBySlug(slug);

  if (!product || product.isArchived) {
    notFound();
  }

  const [allProductsRes, brandsRes, categoriesRes, reviewsRes] = await Promise.allSettled([
    db.getProducts(),
    db.getBrands(),
    db.getCategories(),
    db.getReviews(product.id, true),
  ]);

  const allProducts =
    allProductsRes.status === "fulfilled" ? allProductsRes.value.filter((p) => !p.isArchived) : [];
  const brands =
    brandsRes.status === "fulfilled" && brandsRes.value.length > 0 ? brandsRes.value : MOCK_BRANDS;
  const categories =
    categoriesRes.status === "fulfilled" && categoriesRes.value.length > 0
      ? categoriesRes.value
      : MOCK_CATEGORIES;
  const approvedReviews =
    reviewsRes.status === "fulfilled" ? reviewsRes.value : [];

  const brandName =
    brands.find((b) => b.id === product.brandId)?.name || product.brandId || "AUREVIA";
  const category = categories.find((c) => c.id === product.categoryId);
  const categoryName = category?.name || "Camera Equipment";
  const categorySlug = category?.slug;

  const relatedFiltered = allProducts
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.categoryId === product.categoryId || p.brandId === product.brandId)
    )
    .slice(0, 3);
  const relatedGear =
    relatedFiltered.length > 0
      ? relatedFiltered
      : allProducts.filter((p) => p.id !== product.id).slice(0, 3);

  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Explore", path: "/explore" },
    ...(categorySlug ? [{ name: categoryName, path: `/categories/${categorySlug}` }] : []),
    { name: product.name, path: `/gear/${product.slug}` },
  ];

  return (
    <>
      <StructuredData
        nodes={[
          buildWebPageSchema({
            title: `${product.name} Rental in Gadag | ₹${Math.round(product.dailyPrice).toLocaleString("en-IN")}/Day`,
            description: product.description,
            path: `/gear/${product.slug}`,
          }),
          buildBreadcrumbSchema(breadcrumbItems),
          buildProductSchema(product, {
            brandName,
            categoryName,
            approvedReviews,
          }),
        ]}
      />
      <GearClientDetails
        product={product}
        slug={slug}
        brandName={brandName}
        categoryName={categoryName}
        categorySlug={categorySlug}
        initialReviews={approvedReviews}
        initialRelatedGear={relatedGear}
      />
    </>
  );
}
