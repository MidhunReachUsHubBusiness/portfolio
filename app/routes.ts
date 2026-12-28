import type { Metadata } from "next";
import type { PortfolioPayload, PublicProjectItem } from "@portfolio/cms";
import { profile } from "./content";

export const pages = {
  "": [
    "Full-stack developer",
    "Explore Midhun M’s workbench, development approach, tools and interactive sample projects.",
  ],
  about: [
    "About",
    "Meet Midhun M and explore his approach to full-stack development and interaction design.",
  ],
  skills: [
    "Skills",
    "Inspect 32 development tools and concepts in six families, from TypeScript to 3D rendering.",
  ],
  projects: [
    "Projects",
    "Try Flux, Relay, Forma and Loomline, four interactive sample apps covering analytics, operations, commerce and automation.",
  ],
  learning: [
    "Learning",
    "Explore eight learning topics across interface design, rendering and motion.",
  ],
  journey: [
    "Education and experience",
    "Review the draft timeline for Midhun’s education and professional experience.",
  ],
  achievements: [
    "Sample milestones",
    "Browse examples of portfolio milestones covering tools, responsive layouts, keyboard access and motion.",
  ],
  contact: [
    "Get in touch",
    "Explore Midhun’s contact interface and check a draft message locally without sending it.",
  ],
};

export type Route = keyof typeof pages;

export const sectionId = (route: Route) =>
  route === "projects" ? "work" : route || "top";

export function metadataFor(route: Route) {
  const [label, description] = pages[route];
  return {
    title: label + " | " + profile.name,
    description,
    robots: { index: false, follow: false },
  };
}

export function formatTitle(
  pageTitle: string,
  siteTitle: string,
  template: string,
): string {
  if (!template) return `${pageTitle} | ${siteTitle}`;
  return template
    .replace(/\{page\}/g, pageTitle)
    .replace(/\{site\}/g, siteTitle);
}

export function getRouteMetaValues(
  data: PortfolioPayload,
  route: Route,
  project?: PublicProjectItem | null,
) {
  const seo = data.seoSettings;
  const siteTitle =
    seo.websiteTitle || data.siteSettings.ownerName || profile.name;
  const template = seo.titleTemplate || "{page} | {site}";

  if (project) {
    const rawTitle =
      project.seoTitle || `${project.title} · Projects`;
    const title = formatTitle(rawTitle, siteTitle, template);
    const description =
      project.seoDescription ||
      project.shortDescription ||
      seo.defaultDescription;
    const ogTitle = title;
    const ogDescription = description;
    const ogImage =
      project.ogImageUrl ||
      project.coverImageUrl ||
      seo.defaultOgImageUrl ||
      "";
    const noIndex = !seo.allowIndexing || Boolean(project.noIndex);
    const canonical =
      project.canonicalUrl ||
      (seo.canonicalBaseUrl
        ? `${seo.canonicalBaseUrl.replace(/\/$/, "")}/projects/${project.slug}`
        : "");
    return { title, description, ogTitle, ogDescription, ogImage, noIndex, canonical };
  }

  const routeEntry = seo.routes?.[route];
  const fallback = pages[route];
  const pageTitle = routeEntry?.title || fallback[0];
  const title = formatTitle(pageTitle, siteTitle, template);
  const description =
    routeEntry?.description || seo.defaultDescription || fallback[1];
  const ogTitle = routeEntry?.ogTitle || title;
  const ogDescription = routeEntry?.ogDescription || description;
  const ogImage = routeEntry?.ogImageUrl || seo.defaultOgImageUrl || "";
  const noIndex = !seo.allowIndexing || Boolean(routeEntry?.noIndex);
  const canonical =
    routeEntry?.canonicalUrl ||
    (seo.canonicalBaseUrl
      ? `${seo.canonicalBaseUrl.replace(/\/$/, "")}/${route}`
      : "");

  return { title, description, ogTitle, ogDescription, ogImage, noIndex, canonical };
}

export function buildRouteMetadata(
  data: PortfolioPayload,
  route: Route,
  project?: PublicProjectItem | null,
): Metadata {
  const meta = getRouteMetaValues(data, route, project);
  return {
    title: meta.title,
    description: meta.description,
    robots: meta.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    ...(meta.canonical ? { alternates: { canonical: meta.canonical } } : {}),
    openGraph: {
      title: meta.ogTitle,
      description: meta.ogDescription,
      ...(meta.ogImage ? { images: [{ url: meta.ogImage }] } : {}),
    },
  };
}
