import type { MetadataRoute } from "next";
import { getPublishedPortfolio } from "./lib/portfolio-data";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const data = await getPublishedPortfolio();
  const base = (
    data.seoSettings.canonicalBaseUrl ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000"
  )
    .trim()
    .replace(/\/$/, "");

  if (!data.seoSettings.allowIndexing) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/preview", "/api/"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
