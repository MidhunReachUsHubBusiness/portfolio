import "server-only";
import { unstable_cache } from "next/cache";
import {
  assemblePortfolioPayload,
  getPublishedVersionToken,
} from "@portfolio/cms/queries";
import { DEFAULT_PORTFOLIO_PAYLOAD } from "@portfolio/cms/seed-data";
import type { PortfolioPayload } from "@portfolio/cms";

let lastKnownGood: PortfolioPayload | null = null;

const getCachedPublishedPortfolio = unstable_cache(
  async (): Promise<PortfolioPayload> => {
    const payload = await assemblePortfolioPayload("published");
    if (payload.contentVersion !== "fallback-error") {
      lastKnownGood = payload;
    }
    return payload;
  },
  ["portfolio-published-payload"],
  {
    tags: [
      "portfolio",
      "portfolio:settings",
      "portfolio:seo",
      "portfolio:hero",
      "portfolio:workspace",
      "portfolio:about",
      "portfolio:projects",
      "portfolio:journey",
      "portfolio:skills",
      "portfolio:learning",
      "portfolio:achievements",
      "portfolio:contact",
    ],
    revalidate: 60,
  },
);

export async function getPublishedPortfolio(): Promise<PortfolioPayload> {
  try {
    const [cached, liveToken] = await Promise.all([
      getCachedPublishedPortfolio(),
      getPublishedVersionToken(),
    ]);

    // If Admin published directly in MongoDB while cache held an older version, fetch fresh immediately
    if (
      liveToken !== "unconfigured" &&
      liveToken !== "fallback" &&
      liveToken !== "unseeded" &&
      !cached.contentVersion.startsWith(liveToken.split("-")[0] + "-")
    ) {
      const fresh = await assemblePortfolioPayload("published");
      if (fresh.contentVersion !== "fallback-error") {
        lastKnownGood = fresh;
        return fresh;
      }
    }

    if (cached.contentVersion === "fallback-error" && lastKnownGood) {
      return lastKnownGood;
    }
    return cached;
  } catch (err) {
    console.error("[Portfolio] Fallback to last known good payload:", err);
    return lastKnownGood ?? DEFAULT_PORTFOLIO_PAYLOAD;
  }
}

export async function getPreviewPortfolio(): Promise<PortfolioPayload> {
  return assemblePortfolioPayload("preview");
}
