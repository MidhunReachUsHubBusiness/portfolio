import Home from "../home";
import { metadataFor, pages, type Route } from "../routes";
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(pages)
    .filter(Boolean)
    .map((section) => ({ section }));
}
type Props = { params: Promise<{ section: Route }> };
export async function generateMetadata({ params }: Props) {
  return metadataFor((await params).section);
}
export default async function Section({ params }: Props) {
  return <Home entry={(await params).section} />;
}
