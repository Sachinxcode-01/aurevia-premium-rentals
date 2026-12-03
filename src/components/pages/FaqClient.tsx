"use client";

import React, { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/navigation/Footer";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import { useCart } from "@/hooks/useCart";
import { MOCK_FAQS, type FAQ } from "@/lib/db/mockData";
import { Search } from "lucide-react";

interface FaqClientProps {
  faqs?: FAQ[];
}

export default function FaqClient({ faqs = MOCK_FAQS }: FaqClientProps) {
  const { cart } = useCart();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const categories = ["All", ...Array.from(new Set(faqs.map((f) => f.category || "General")))];

  const filteredFaqs = faqs.filter((f) => {
    const matchesCategory = activeCategory === "All" || f.category === activeCategory;
    const matchesQuery =
      f.question.toLowerCase().includes(search.toLowerCase()) ||
      f.answer.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="min-h-screen bg-obsidian text-ivory pb-20">
      <Navbar cartItemCount={cart.length} />

      <div className="pt-32 pb-12 px-6 md:px-12 max-w-7xl mx-auto border-b border-white/5 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-1">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "FAQ", path: "/faq" },
            ]}
            className="mb-3"
          />
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gold-champagne font-mono block mb-2">
            Knowledge Vault
          </span>
          <h1 className="serif-heading text-4xl md:text-5xl lg:text-6xl font-light text-ivory">
            Help &amp; <span className="text-gold">FAQs</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-gray mt-2 max-w-2xl font-light">
            Direct answers about camera rental rates in Gadag, KYC documents, zero-deposit eligibility, doorstep delivery, extensions, and equipment care.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <input
            type="text"
            aria-label="Search frequently asked questions"
            placeholder="Search FAQs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 text-xs rounded-full px-4 py-2 pr-8 focus:outline-none focus:border-gold-champagne/40"
          />
          <Search size={14} className="absolute right-3 top-3.5 text-muted-gray" />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 pt-8 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-mono transition cursor-pointer border ${
              activeCategory === cat
                ? "bg-gold-champagne text-obsidian border-gold-champagne font-bold"
                : "bg-white/5 text-muted-gray border-white/10 hover:text-ivory"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8 space-y-4">
        {filteredFaqs.length === 0 ? (
          <p className="text-xs text-muted-gray font-mono text-center">NO MATCHING FAQs FOUND</p>
        ) : (
          filteredFaqs.map((faq) => (
            <details
              key={faq.id}
              open
              className="group glass-panel border-white/5 rounded-lg p-5 [&_summary::-webkit-details-marker]:hidden transition"
            >
              <summary className="flex justify-between items-center font-semibold text-xs sm:text-sm text-ivory cursor-pointer select-none">
                <span>{faq.question}</span>
                <span className="text-gold-champagne group-open:rotate-180 transition text-xs ml-4 shrink-0">
                  ▼
                </span>
              </summary>
              <p className="text-xs sm:text-sm text-muted-gray leading-relaxed font-light mt-3 pt-3 border-t border-white/5">
                {faq.answer}
              </p>
            </details>
          ))
        )}

        <div className="pt-8 flex flex-wrap gap-3 text-xs font-mono">
          <Link
            href="/explore"
            className="px-4 py-2 rounded-lg bg-gold-champagne text-obsidian font-bold uppercase tracking-wider hover:bg-gold-warm transition"
          >
            Browse Gear Catalog
          </Link>
          <Link
            href="/guides"
            className="px-4 py-2 rounded-lg border border-white/15 text-ivory hover:border-gold-champagne transition"
          >
            Read Rental Guides
          </Link>
          <Link
            href="/contact"
            className="px-4 py-2 rounded-lg border border-white/15 text-ivory hover:border-gold-champagne transition"
          >
            Contact Gadag Studio
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}
