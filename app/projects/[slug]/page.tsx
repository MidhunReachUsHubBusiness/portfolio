import Home from "../../home";
import { projects } from "../../content";
export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.title.toLowerCase() }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = projects.find((p) => p.title.toLowerCase() === slug)!;
  return {
    title: p.title + " · Projects | Midhun M",
    description: p.summary,
    robots: { index: false },
  };
}
export default function Project() {
  return <Home entry="projects" />;
}
