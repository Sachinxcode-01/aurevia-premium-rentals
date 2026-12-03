import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/navigation/Footer";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import StructuredData from "@/components/seo/StructuredData";
import { BUSINESS_CONFIG, buildWhatsAppUrl } from "@/config/business";
import { MOCK_BRANDS, MOCK_CATEGORIES } from "@/lib/db/mockData";
import { db } from "@/lib/db/store";
import { buildCategoryMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildOfferCatalogSchema,
  buildServiceSchema,
  buildWebPageSchema,
} from "@/lib/seo/structured-data";
import { ArrowRight, CheckCircle2, MessageCircle, ShieldCheck } from "lucide-react";

export const revalidate = 300;

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return MOCK_CATEGORIES.map((cat) => ({ slug: cat.slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const categories = await db.getCategories().catch(() => MOCK_CATEGORIES);
  const category = (categories.length > 0 ? categories : MOCK_CATEGORIES).find(
    (c) => c.slug === slug
  );

  if (!category) {
    notFound();
  }

  const products = await db.getProducts({ categorySlug: slug }).catch(() => []);
  const activeCount = products.filter((p) => !p.isArchived).length;
  return buildCategoryMetadata(category, activeCount);
}

export default async function CategoryDetailPage({ params }: CategoryPageProps) {
  const { slug } = await params;

  const [categoriesRes, productsRes, brandsRes] = await Promise.allSettled([
    db.getCategories(),
    db.getProducts({ categorySlug: slug }),
    db.getBrands(),
  ]);

  const categories =
    categoriesRes.status === "fulfilled" && categoriesRes.value.length > 0
      ? categoriesRes.value
      : MOCK_CATEGORIES;

  const category = categories.find((c) => c.slug === slug);
  if (!category) {
    notFound();
  }

  const products =
    productsRes.status === "fulfilled"
      ? productsRes.value.filter((p) => !p.isArchived)
      : [];
  const brands =
    brandsRes.status === "fulfilled" && brandsRes.value.length > 0
      ? brandsRes.value
      : MOCK_BRANDS;

  const whatsappUrl = buildWhatsAppUrl(
    `Hello Prem sir, I would like to enquire about ${category.name} availability for rent from AUREVIA in Gadag.`
  );

  const schemaNodes = [
    buildWebPageSchema({
      title: `${category.name} Rental in Gadag, Karnataka`,
      description: category.description,
      path: `/categories/${category.slug}`,
      type: "CollectionPage",
    }),
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Categories", path: "/categories" },
      { name: category.name, path: `/categories/${category.slug}` },
    ]),
    buildServiceSchema({
      name: `${category.name} Rental — ${BUSINESS_CONFIG.brand.fullName}`,
      description: category.description,
      path: `/categories/${category.slug}`,
    }),
    ...(products.length > 0
      ? [buildOfferCatalogSchema(products, `${category.name} Rental Catalog`, `/categories/${category.slug}`)]
      : []),
  ];

  return (
    <div className="min-h-screen bg-obsidian text-ivory flex flex-col">
      <StructuredData nodes={schemaNodes} />
      <Navbar />
      <main className="flex-1 pt-32 pb-20 px-6 md:px-12 max-w-7xl mx-auto w-full space-y-12">
        <div className="border-b border-white/5 pb-10 space-y-4">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "Categories", path: "/categories" },
              { name: category.name, path: `/categories/${category.slug}` },
            ]}
          />
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gold-champagne font-mono block">
            Gadag Studio Vault • {category.slug}
          </span>
          <h1 className="serif-heading text-4xl md:text-5xl lg:text-6xl font-light text-ivory">
            {category.name} <span className="text-gold">Rental in Gadag</span>
          </h1>
          <p className="text-sm text-muted-gray max-w-2xl font-light leading-relaxed">
            {category.description}. Available for appointment pickup at {BUSINESS_CONFIG.locations.primaryVault.fullAddress} or Pelican flight-case delivery across Gadag, Hubballi, Dharwad, Belagavi, and Bengaluru.
          </p>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => {
              const brandName =
                brands.find((b) => b.id === product.brandId)?.name || "Verified";
              const isAvailable = product.inventoryQty > 0;
              return (
                <article
                  key={product.id}
                  className="glass-panel border-white/5 hover:border-gold-champagne/40 rounded-xl overflow-hidden flex flex-col justify-between transition"
                >
                  <div className="relative h-52 bg-black/40 border-b border-white/5">
                    <Image
                      src={product.imagePrimary}
                      alt={`${product.name} rental at AUREVIA Gadag`}
                      fill
                      sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-muted-gray">
                        <span>{brandName}</span>
                        <span className={isAvailable ? "text-emerald-400" : "text-rose-400"}>
                          {isAvailable ? `${product.inventoryQty} In Stock` : "Booked"}
                        </span>
                      </div>
                      <h2 className="serif-heading text-2xl font-light text-ivory">
                        <Link href={`/gear/${product.slug}`} className="hover:text-gold-champagne transition">
                          {product.name}
                        </Link>
                      </h2>
                      <p className="text-xs text-muted-gray font-light leading-relaxed line-clamp-3">
                        {product.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-mono uppercase text-muted-gray block">
                          Daily Rate
                        </span>
                        <span className="text-lg font-bold font-mono text-gold-champagne">
                          ₹{product.dailyPrice.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <Link
                        href={`/gear/${product.slug}`}
                        className="px-4 py-2 rounded-lg bg-gold-champagne text-obsidian text-xs font-bold uppercase tracking-wider hover:bg-gold-warm transition inline-flex items-center gap-1.5"
                      >
                        <span>View &amp; Book</span>
                        <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="glass-panel border-white/5 rounded-2xl p-8 md:p-10 space-y-6">
            <div className="space-y-2 max-w-2xl">
              <h2 className="serif-heading text-2xl font-light text-ivory">
                Concierge Sourcing &amp; Custom {category.name} Kits
              </h2>
              <p className="text-xs sm:text-sm text-muted-gray font-light leading-relaxed">
                Online individual SKUs in {category.name} are currently allocated through our curated Production Kits and direct concierge desk in Gadag. Contact {BUSINESS_CONFIG.brand.founder} for current availability, kit pairings, and custom quotes.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/packages"
                className="px-5 py-2.5 rounded-lg bg-gold-champagne text-obsidian text-xs font-bold uppercase tracking-wider hover:bg-gold-warm transition inline-flex items-center gap-2"
              >
                <span>Explore Production Kits</span>
                <ArrowRight size={14} />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider hover:bg-emerald-500/20 transition inline-flex items-center gap-2"
              >
                <MessageCircle size={14} />
                <span>WhatsApp Concierge</span>
              </a>
              <Link
                href="/explore"
                className="px-5 py-2.5 rounded-lg border border-white/15 text-ivory text-xs font-semibold uppercase tracking-wider hover:border-gold-champagne transition"
              >
                Browse All Listed Gear
              </Link>
            </div>
          </div>
        )}

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          <div className="glass-panel border-white/5 rounded-xl p-6 space-y-2">
            <h2 className="serif-heading text-lg text-ivory flex items-center gap-2">
              <ShieldCheck size={18} className="text-gold-champagne" />
              {BUSINESS_CONFIG.depositPolicy.headline}
            </h2>
            <p className="text-xs text-muted-gray font-light leading-relaxed">
              {BUSINESS_CONFIG.depositPolicy.summary}
            </p>
          </div>
          <div className="glass-panel border-white/5 rounded-xl p-6 space-y-2">
            <h2 className="serif-heading text-lg text-ivory flex items-center gap-2">
              <CheckCircle2 size={18} className="text-gold-champagne" />
              Gadag Pickup &amp; Regional Dispatch
            </h2>
            <p className="text-xs text-muted-gray font-light leading-relaxed">
              Free appointment pickup at {BUSINESS_CONFIG.locations.primaryVault.fullAddress} ({BUSINESS_CONFIG.hours.shortSummary}) or Pelican-cased dispatch across Gadag, Hubballi, Dharwad, Belagavi, and Bengaluru.
            </p>
          </div>
        </section>

        <section className="pt-4 border-t border-white/5">
          <h2 className="text-xs font-mono uppercase tracking-widest text-gold-champagne mb-4">
            Other Equipment Categories
          </h2>
          <div className="flex flex-wrap gap-2">
            {categories
              .filter((c) => c.slug !== category.slug)
              .map((c) => (
                <Link
                  key={c.slug}
                  href={`/categories/${c.slug}`}
                  className="px-3.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-ivory/80 hover:border-gold-champagne/40 hover:text-gold-champagne transition"
                >
                  {c.name}
                </Link>
              ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
