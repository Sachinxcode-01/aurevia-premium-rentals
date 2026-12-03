import type { MetadataRoute } from "next";
import { SEO_CONFIG } from "@/lib/seo/config";
import {
  AI_SEARCH_BOTS,
  AI_TRAINING_BOTS,
  DUPLICATE_QUERY_DISALLOW,
  PRIVATE_DISALLOW_PATHS,
  SEARCH_ENGINE_BOTS,
  shouldAllowAiTrainingCrawlers,
} from "@/lib/seo/robots";

export default function robots(): MetadataRoute.Robots {
  const disallowList = [...PRIVATE_DISALLOW_PATHS, ...DUPLICATE_QUERY_DISALLOW];
  const allowTraining = shouldAllowAiTrainingCrawlers();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: disallowList,
      },
      ...SEARCH_ENGINE_BOTS.map((bot) => ({
        userAgent: bot,
        allow: "/",
        disallow: disallowList,
      })),
      ...AI_SEARCH_BOTS.map((bot) => ({
        userAgent: bot,
        allow: "/",
        disallow: disallowList,
      })),
      ...AI_TRAINING_BOTS.map((bot) =>
        allowTraining
          ? {
              userAgent: bot,
              allow: "/",
              disallow: disallowList,
            }
          : {
              userAgent: bot,
              disallow: "/",
            }
      ),
    ],
    sitemap: `${SEO_CONFIG.siteUrl}/sitemap.xml`,
    host: SEO_CONFIG.siteUrl,
  };
}
