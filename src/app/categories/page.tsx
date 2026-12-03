import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/navigation/Footer";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import StructuredData from "@/components/seo/StructuredData";
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from "@/lib/db/mockData";
import { db } from "@/lib/db/store";
import { buildMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildServiceSchema,
  buildWebPageSchema,
} from "@/lib/seo/structured-data";
import { ArrowRight, Camera } from "lucide-react";

export const revalidate = 300;

const PAGE_TITLE = "Camera & Cinema Equipment Categories in Gadag";
const PAGE_DESCRIPTION =
  "Explore rental categories at AUREVIA in Gadag, Karnataka: DSLR cameras, full-frame mirrorless bodies, cinema cameras, lenses, gimbals, lighting, audio, and accessories.";

export const metadata: Metadata = buildMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/categories",
});

export default async function CategoriesIndexPage() {
  const [categoriesRes, productsRes] = await Promise.allSettled([
    db.getCategories(),
    db.getProducts(),
  ]);

  const categories =
    categoriesRes.status === "fulfilled" && categoriesRes.value.length > 0
      ? categoriesRes.value
      : MOCK_CATEGORIES;

  const products =
    productsRes.status === "fulfilled" && productsRes.value.length > 0
      ? productsRes.value.filter((p) => !p.isArchived)
      : MOCK_PRODUCTS;

  return (
    <div className="min-h-screen bg-obsidian text-ivory flex flex-col">
      <StructuredData
        nodes={[
          buildWebPageSchema({
            title: PAGE_TITLE,
            description: PAGE_DESCRIPTION,
            path: "/categories",
            type: "CollectionPage",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Categories", path: "/categories" },
          ]),
          buildServiceSchema({
            name: "AUREVIA Camera & Production Equipment Categories",
            description: PAGE_DESCRIPTION,
            path: "/categories",
            categories,
          }),
        ]}
      />
      <Navbar />
      <main className="flex-1 pt-32 pb-20 px-6 md:px-12 max-w-7xl mx-auto w-full space-y-12">
        <div className="border-b border-white/5 pb-10 space-y-4">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "Categories", path: "/categories" },
            ]}
          />
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gold-champagne font-mono block">
            Equipment Directory
          </span>
          <h1 className="serif-heading text-4xl md:text-5xl lg:text-6xl font-light text-ivory">
            Rental <span className="text-gold">Equipment Categories</span>
          </h1>
          <p className="text-sm text-muted-gray max-w-2xl font-light leading-relaxed">
            Browse AUREVIA&apos;s camera bodies, cinema systems, lenses, gimbals, studio lighting, audio gear, and production accessories in Gadag, Karnataka.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            return (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className="glass-panel border-white/5 hover:border-gold-champagne/40 rounded-xl p-6 flex flex-col justify-between space-y-6 transition group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-lg bg-gold-champagne/10 text-gold-champagne flex items-center justify-center">
                      <Camera size={16} />
                    </span>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-muted-gray">
                      {count > 0 ? `${count} Listed` : "Concierge"}
                    </span>
                  </div>
                  <h2 className="serif-heading text-xl font-light text-ivory group-hover:text-gold-champagne transition">
                    {cat.name}
                  </h2>
                  <p className="text-xs text-muted-gray font-light leading-relaxed">
                    {cat.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs font-mono uppercase tracking-wider text-gold-champagne">
                  <span>View Category</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
