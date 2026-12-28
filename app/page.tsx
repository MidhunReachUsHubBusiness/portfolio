import Home from "./home";
import { getPublishedPortfolio } from "./lib/portfolio-data";
import { buildRouteMetadata } from "./routes";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const data = await getPublishedPortfolio();
  return buildRouteMetadata(data, "");
}

export default async function Page() {
  const data = await getPublishedPortfolio();
  return <Home entry="" initialData={data} />;
}
