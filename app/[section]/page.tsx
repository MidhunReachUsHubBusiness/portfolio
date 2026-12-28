import { notFound } from "next/navigation";
import Home from "../home";
import { getPublishedPortfolio } from "../lib/portfolio-data";
import { buildRouteMetadata, pages, type Route } from "../routes";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ section: string }> };

function isValidSection(
  section: string,
  data: Awaited<ReturnType<typeof getPublishedPortfolio>>,
): section is Exclude<Route, ""> {
  if (!section || !Object.hasOwn(pages, section)) return false;
  const cfg = data.siteSettings.sections.find((s) => s.key === section);
  return cfg ? cfg.isVisible : true;
}

export async function generateMetadata({ params }: Props) {
  const { section } = await params;
  const data = await getPublishedPortfolio();
  if (!isValidSection(section, data)) {
    return { title: "Not found", robots: { index: false, follow: false } };
  }
  return buildRouteMetadata(data, section);
}

export default async function Section({ params }: Props) {
  const { section } = await params;
  const data = await getPublishedPortfolio();
  if (!isValidSection(section, data)) {
    notFound();
  }
  return <Home entry={section} initialData={data} />;
}
