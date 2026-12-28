import type { Metadata } from "next";
import "./style.css";
import { getPublishedPortfolio } from "./lib/portfolio-data";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPublishedPortfolio();
  const title = `${data.siteSettings.ownerName} | ${data.siteSettings.defaultTitle}`;
  const allowIndexing = data.seoSettings.allowIndexing;
  const favicon = data.siteSettings.faviconUrl;
  const siteUrl = (
    data.seoSettings.canonicalBaseUrl ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000"
  ).trim();
  let metadataBase: URL | undefined;
  try {
    metadataBase = new URL(siteUrl);
  } catch {
    metadataBase = new URL("http://localhost:3000");
  }
  return {
    metadataBase,
    title,
    description:
      data.seoSettings.defaultDescription || data.siteSettings.websiteDescription,
    robots: allowIndexing
      ? { index: true, follow: true }
      : { index: false, follow: false },
    ...(favicon ? { icons: { icon: favicon } } : {}),
  };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
