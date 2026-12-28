import { notFound } from "next/navigation";
import Home from "../../home";
import { getPublishedPortfolio } from "../../lib/portfolio-data";
import { buildRouteMetadata } from "../../routes";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const data = await getPublishedPortfolio();
  const project = data.projects.find(
    (p) => p.slug.toLowerCase() === slug.toLowerCase(),
  );
  if (!project) {
    return { title: "Project not found", robots: { index: false, follow: false } };
  }
  return buildRouteMetadata(data, "projects", project);
}

export default async function Project({ params }: Props) {
  const { slug } = await params;
  const data = await getPublishedPortfolio();
  const projectsVisible =
    data.siteSettings.sections.find((s) => s.key === "projects")?.isVisible !==
    false;
  const project = data.projects.find(
    (p) => p.slug.toLowerCase() === slug.toLowerCase(),
  );
  if (!projectsVisible || !project) {
    notFound();
  }
  return (
    <Home
      entry="projects"
      initialData={data}
      initialProjectSlug={project.slug}
    />
  );
}
