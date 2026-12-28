import { notFound } from "next/navigation";
import { verifyPreviewToken } from "@portfolio/cms/preview-token";
import Home from "../home";
import { getPreviewPortfolio } from "../lib/portfolio-data";
import { pages, type Route } from "../routes";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Draft Preview | Portfolio CMS",
  robots: { index: false, follow: false },
};

export default async function PreviewPage({
  searchParams,
}: {
  searchParams: Promise<{
    token?: string;
    section?: string;
    slug?: string;
    theme?: string;
  }>;
}) {
  const params = await searchParams;
  const token = params.token || "";
  const verified = verifyPreviewToken(token);
  if (!verified) {
    notFound();
  }

  const data = await getPreviewPortfolio();
  const rawSection = params.section ?? verified.section ?? "";
  const entry: Route = Object.hasOwn(pages, rawSection)
    ? (rawSection as Route)
    : "";
  const slug = params.slug ?? verified.slug;
  const forcedTheme =
    params.theme === "dark" || params.theme === "light"
      ? params.theme
      : verified.theme;

  return (
    <Home
      entry={entry}
      initialData={data}
      initialProjectSlug={slug}
      forcedTheme={forcedTheme}
      previewMode
    />
  );
}
