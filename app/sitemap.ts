import type { MetadataRoute } from "next";
import { getPublishedPortfolio } from "./lib/portfolio-data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getPublishedPortfolio();
  if (!data.seoSettings.allowIndexing) {
    return [];
  }

  const base = (
    data.seoSettings.canonicalBaseUrl ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000"
  )
    .trim()
    .replace(/\/$/, "");

  const entries: MetadataRoute.Sitemap = [];
  const homeSeo = data.seoSettings.routes[""];
  if (!homeSeo?.noIndex) {
    entries.push({
      url: base + "/",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    });
  }

  for (const sec of data.siteSettings.sections) {
    if (!sec.isVisible) continue;
    const seoEntry = data.seoSettings.routes[sec.key];
    if (seoEntry?.noIndex) continue;
    entries.push({
      url: `${base}/${sec.key}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  const projectsVisible =
    data.siteSettings.sections.find((s) => s.key === "projects")?.isVisible !==
    false;
  if (projectsVisible) {
    for (const proj of data.projects) {
      if (proj.noIndex) continue;
      entries.push({
        url: `${base}/projects/${proj.slug}`,
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  return entries;
}
