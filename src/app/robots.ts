import { MetadataRoute } from "next";
import { BUSINESS_CONFIG } from "@/config/business";

const PRIVATE_ROUTES = [
  "/api/",
  "/dashboard/",
  "/admin/",
  "/cart",
  "/checkout",
  "/booking/confirmation",
  "/kyc",
  "/verify/",
  "/return/booking",
  "/reset-password",
  "/forgot-password",
];

export default function robots(): MetadataRoute.Robots {
  const baseUrl = BUSINESS_CONFIG.brand.siteUrl;
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVATE_ROUTES,
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: PRIVATE_ROUTES,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
