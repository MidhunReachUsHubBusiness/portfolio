"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type {
  DeveloperWorkspaceData,
  HeroData,
  PortfolioPayload,
} from "@portfolio/cms";
import { LoadingSignal } from "./loading-signal";
import Work from "./reel";
import { useNavigation } from "./navigation";
import { pages, type Route } from "./routes";
import { water } from "./water";
import {
  Dock,
  About,
  Table,
  Learning,
  Journey,
  Highlights,
  Contact,
} from "./sections";

function renderHighlightedLine(
  text: string,
  phrase: string,
  emphasisStyle: HeroData["emphasisStyle"],
) {
  if (!phrase || !text.toLowerCase().includes(phrase.toLowerCase())) {
    return text;
  }
  const idx = text.toLowerCase().indexOf(phrase.toLowerCase());
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + phrase.length);
  const after = text.slice(idx + phrase.length);
  const cls =
    emphasisStyle === "italic-serif-red"
      ? undefined
      : `hero-emph-${emphasisStyle}`;
  return (
    <>
      {before}
      {emphasisStyle === "italic-serif-red" ? (
        <i>{match}</i>
      ) : (
        <span className={cls}>{match}</span>
      )}
      {after}
    </>
  );
}

function Bench({ data }: { data: DeveloperWorkspaceData }) {
  const seg1 = data.progressSegments[0];
  const seg2 = data.progressSegments[0] + data.progressSegments[1];

  return (
    <div
      className="bench"
      aria-hidden
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.transform =
          "rotateY(" +
          ((e.clientX - r.x) / r.width - 0.5) * 21 +
          "deg) rotateX(" +
          (0.5 - (e.clientY - r.y) / r.height) * 16 +
          "deg)";
      }}
      onPointerLeave={(e) => (e.currentTarget.style.transform = "")}
    >
      {data.showSectionLabel && (
        <small>
          {data.sectionNumber} — {data.sectionLabel}
        </small>
      )}
      {data.showBasePlate && <div className="base" />}
      {data.showCodeCard && (
        <div className="code">
          <header>● ● ●　{data.codeFilename}</header>
          <pre>{data.codeContent}</pre>
        </div>
      )}
      {data.showDashboardCard && (
        <div className="ui">
          <header>● ● ●　　 {data.dashboardFilename}</header>
          <strong>{data.dashboardTitle}</strong>
          <hr />
          <div className="chart">
            {data.showChart && (
              <div>
                {data.chartBars.map((n, idx) => (
                  <i key={idx} style={{ height: n + "%" }} />
                ))}
              </div>
            )}
            {data.showProgressRing && (
              <aside>
                <b
                  style={
                    seg1 !== 32 || seg2 !== 61
                      ? {
                          background: `conic-gradient(#ff243e ${seg1}%, #271e20 ${seg1}% ${seg2}%, #cfc6c8 ${seg2}%)`,
                        }
                      : undefined
                  }
                />
              </aside>
            )}
          </div>
          <hr />
        </div>
      )}
      {data.showFloatingBadge && <em>{data.floatingBadgeText}</em>}
      {data.showInstructionText && (
        <p>
          {data.instructionLine1}
          <br />
          {data.instructionLine2}
        </p>
      )}
    </div>
  );
}

export default function Home({
  entry,
  initialData,
  initialProjectSlug,
  forcedTheme,
  previewMode = false,
}: {
  entry: Route;
  initialData: PortfolioPayload;
  initialProjectSlug?: string;
  forcedTheme?: "light" | "dark";
  previewMode?: boolean;
}) {
  const [data, setData] = useState<PortfolioPayload>(initialData);
  const [mounted, mark] = useState(false);
  const wheel = useRef<Lenis | null>(null);
  const [dark, theme] = useState(forcedTheme === "dark");
  const [menu, M] = useState(false),
    [motion, A] = useState(false);
  const knownNonceRef = useRef(
    initialData.contentVersion.split("-")[0] || "1",
  );

  useEffect(() => {
    setData(initialData);
    knownNonceRef.current =
      initialData.contentVersion.split("-")[0] || knownNonceRef.current;
  }, [initialData]);

  // Keep already-open public sessions fresh when content is published in Admin
  useEffect(() => {
    if (previewMode) return;
    let cancelled = false;
    async function checkForUpdate() {
      if (document.visibilityState === "hidden") return;
      try {
        const res = await fetch("/api/content-version", {
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = (await res.json()) as { version?: string };
        const nextNonce = json.version?.split("-")[0];
        if (
          nextNonce &&
          nextNonce !== "unconfigured" &&
          nextNonce !== "fallback" &&
          nextNonce !== "unseeded" &&
          nextNonce !== knownNonceRef.current
        ) {
          knownNonceRef.current = nextNonce;
          const fullRes = await fetch("/api/portfolio-public", {
            cache: "no-store",
          });
          if (!fullRes.ok) return;
          const fresh = (await fullRes.json()) as PortfolioPayload;
          if (!cancelled) {
            setData(fresh);
            requestAnimationFrame(() => ScrollTrigger.refresh());
          }
        }
      } catch {
        // Silent network fallback when offline
      }
    }
    const timer = setInterval(checkForUpdate, 15000);
    window.addEventListener("focus", checkForUpdate);
    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener("focus", checkForUpdate);
    };
  }, [previewMode]);

  useLayoutEffect(() => {
    mark(true);
    gsap.registerPlugin(ScrollTrigger);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (data.siteSettings.motionDefault === "off") {
        A(false);
        return;
      }
      A(
        !media.matches &&
          !(
            navigator.hardwareConcurrency && navigator.hardwareConcurrency < 3
          ) &&
          !(navigator as Navigator & { connection?: { saveData: boolean } })
            .connection?.saveData,
      );
    };
    const preference = matchMedia("(prefers-color-scheme:dark)");
    const applyMode = () => {
      if (forcedTheme) {
        theme(forcedTheme === "dark");
        return;
      }
      const queryTheme = new URLSearchParams(location.search).get("theme");
      const storedTheme = localStorage.getItem("mode");
      const configuredDefault =
        data.siteSettings.defaultTheme === "dark"
          ? "dark"
          : data.siteSettings.defaultTheme === "light"
            ? "light"
            : preference.matches
              ? "dark"
              : "light";
      theme((queryTheme ?? storedTheme ?? configuredDefault) === "dark");
    };
    applyMode();
    preference.addEventListener("change", applyMode);
    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      preference.removeEventListener("change", applyMode);
    };
  }, [
    forcedTheme,
    data.siteSettings.defaultTheme,
    data.siteSettings.motionDefault,
  ]);

  useEffect(() => {
    document.body.classList.toggle("still", !motion);
    if (!motion) return;
    const ctx = gsap.context(() => {
      for (const selector of [
        ".intro",
        ".elements>*",
        ".facts",
        "#contact h2",
      ]) {
        ScrollTrigger.batch(selector, {
          once: true,
          start: "top 96%",
          onEnter: (els) =>
            gsap.from(els, {
              opacity: 0,
              y: 32,
              rotationX: selector === ".elements>*" ? 65 : 0,
              duration: 0.55,
              stagger: 0.018,
              clearProps: "opacity,transform",
            }),
        });
      }
    });
    const stop = water();
    const desktop = gsap
      .matchMedia()
      .add(
        "(pointer:fine) and (hover:hover) and (prefers-reduced-motion:no-preference)",
        () => {
          const lenis = new Lenis({
            lerp: 0.135,
            syncTouch: false,
            allowNestedScroll: true,
            prevent: (el) => el.tagName === "DIALOG",
            virtualScroll: ({ event }) =>
              !document.querySelector("dialog[open]") &&
              !(
                "ctrlKey" in event &&
                (event.ctrlKey || event.shiftKey || event.metaKey)
              ),
          });
          wheel.current = lenis;
          const cancel = () => lenis.reset();
          const tick = (time: number) => lenis.raf(time * 1000);
          lenis.on("scroll", () => ScrollTrigger.update());
          gsap.ticker.add(tick);
          window.addEventListener("pointerdown", cancel);
          window.addEventListener("keydown", cancel);
          return () => {
            window.removeEventListener("pointerdown", cancel);
            window.removeEventListener("keydown", cancel);
            gsap.ticker.remove(tick);
            wheel.current = null;
            lenis.destroy();
          };
        },
      );
    const lines = gsap.matchMedia().add("(min-width:801px)", () => {
      document.querySelectorAll(".event").forEach((event) => {
        gsap.fromTo(
          event.children,
          { opacity: 0, y: 54, rotationX: 14 },
          {
            opacity: 1,
            y: 0,
            rotationX: 0,
            ease: "none",
            scrollTrigger: {
              trigger: event,
              start: "top 96%",
              end: "top 63%",
              scrub: true,
            },
          },
        );
      });
      const spineEl = document.querySelector(".spine");
      if (spineEl) {
        gsap.fromTo(
          spineEl,
          { "--fill": "0%" },
          {
            "--fill": "100%",
            ease: "none",
            scrollTrigger: {
              trigger: spineEl,
              start: "top 65%",
              end: "bottom 65%",
              scrub: true,
            },
          },
        );
      }
    });
    return () => {
      desktop.revert();
      lines.revert();
      ctx.revert();
      stop?.();
    };
  }, [motion, data.contentVersion]);

  const active = useNavigation(wheel, data, previewMode);

  const visibleSectionMap = new Map<string, boolean>();
  for (const s of data.siteSettings.sections) {
    visibleSectionMap.set(s.key, s.isVisible);
  }
  const isSectionVisible = (key: string) =>
    visibleSectionMap.get(key) !== false;

  const topNavSections = [...data.siteSettings.sections]
    .filter((s) => s.isVisible && s.showInTopNav)
    .sort((a, b) => a.order - b.order);

  const customTopLinks = [...data.siteSettings.customNavLinks]
    .filter(
      (l) => l.isVisible && (l.placement === "top" || l.placement === "both"),
    )
    .sort((a, b) => a.order - b.order);

  const hero = data.hero;
  const visibleButtons = [...hero.ctaButtons]
    .filter((b) => b.isVisible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const renderEmphasizedLine3 = (text: string) => {
    if (hero.emphasisStyle === "italic-serif-red") {
      return <i>{text}</i>;
    }
    return <span className={`hero-emph-${hero.emphasisStyle}`}>{text}</span>;
  };

  return (
    <main id="top" data-theme={dark ? "dark" : "light"}>
      {previewMode && (
        <div className="previewBanner">
          DRAFT PREVIEW — Viewing unpublished CMS content from MongoDB
        </div>
      )}
      {!entry && !previewMode && <LoadingSignal />}
      <noscript>
        <style>
          {
            ".mode,#toggle,.links,.hero footer button,#contact form,.filters,.reelNav,.launch{display:none!important}.hero{min-height:auto}"
          }
        </style>
        <div className="fallbackNav">
          {Object.keys(pages)
            .filter((slug) => !slug || isSectionVisible(slug))
            .map((slug) => (
              <a key={slug} href={"/" + slug}>
                {slug || "Home"}
              </a>
            ))}
        </div>
      </noscript>
      <div
        className="hero"
        style={!mounted && entry ? { minHeight: "auto" } : undefined}
      >
        <nav
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              M(false);
              document.getElementById("toggle")?.focus();
            }
          }}
        >
          <a className="logo" href="/" aria-label="Home">
            {data.siteSettings.navbarLogoType === "image" &&
            data.siteSettings.navbarLogoUrl ? (
              <img src={data.siteSettings.navbarLogoUrl} alt="Home" />
            ) : data.siteSettings.navbarLogoType === "text" ? (
              <strong style={{ fontSize: 18 }}>
                {data.siteSettings.navbarMonogramText || "MM"}
              </strong>
            ) : (
              <svg viewBox="0 0 56 40" fill="currentColor" aria-hidden="true">
                <path d="M1 38 8 2h9l11 19L40 2h9L30 33h-5L14 15l-4 23Z" />
                <path fill="var(--signal)" d="m43 17 7-12 5 33H46Z" />
              </svg>
            )}
          </a>
          <button id="toggle" aria-expanded={menu} onClick={() => M(!menu)}>
            {menu ? "Close" : "Menu"}
          </button>
          <div className={menu ? "links open" : "links"}>
            {topNavSections.map((sec) => (
              <a
                key={sec.key}
                onClick={() => M(false)}
                href={sec.key === "projects" ? "/projects" : "/" + sec.key}
              >
                {sec.topNavLabel}
              </a>
            ))}
            {customTopLinks.map((link) => (
              <a
                key={link.id}
                onClick={() => M(false)}
                href={link.url}
                target={link.openInNewTab ? "_blank" : undefined}
                rel={link.openInNewTab ? "noopener noreferrer" : undefined}
              >
                {link.label}
              </a>
            ))}
          </div>
          <button
            className="mode"
            aria-label={"Theme · " + (dark ? "Dark" : "Light")}
            aria-pressed={dark}
            onClick={() => {
              theme(!dark);
              if (!previewMode) {
                localStorage.setItem("mode", dark ? "light" : "dark");
                const u = new URL(location.href);
                u.searchParams.delete("theme");
                history.replaceState(history.state, "", u);
              }
            }}
          >
            <span aria-hidden>{dark ? "☾" : "☀"}</span>{" "}
            {dark ? "Dark" : "Light"}
          </button>
        </nav>
        {(mounted || !entry) && (
          <>
            <div className="lead">
              <div>
                <small className={hero.showStatusIndicator ? undefined : "no-indicator"}>
                  {hero.introLabel || `${hero.displayName} · ${hero.designation}`}
                  {hero.availabilityStatus && (
                    <span className="heroAvail">{hero.availabilityStatus}</span>
                  )}
                </small>
                <h1>
                  {hero.headingLine1 && (
                    <>
                      {renderHighlightedLine(
                        hero.headingLine1,
                        hero.highlightedPhrase,
                        hero.emphasisStyle,
                      )}
                      <br />
                    </>
                  )}
                  {hero.headingLine2 && (
                    <>
                      {renderHighlightedLine(
                        hero.headingLine2,
                        hero.highlightedPhrase,
                        hero.emphasisStyle,
                      )}
                      <br />
                    </>
                  )}
                  {hero.highlightedLine3 &&
                    renderEmphasizedLine3(hero.highlightedLine3)}
                  {hero.extraHeadingLines.map((extra) => (
                    <React.Fragment key={extra.id}>
                      <br />
                      {extra.isHighlighted
                        ? renderEmphasizedLine3(extra.text)
                        : extra.text}
                    </React.Fragment>
                  ))}
                </h1>
                <p>
                  {hero.descriptionPrimary}
                  {hero.descriptionSecondary && (
                    <>
                      <br />
                      {hero.descriptionSecondaryBold ? (
                        <strong>{hero.descriptionSecondary}</strong>
                      ) : (
                        hero.descriptionSecondary
                      )}
                    </>
                  )}
                  {hero.supportingCaption && (
                    <>
                      <br />
                      <span>{hero.supportingCaption}</span>
                    </>
                  )}
                </p>
                <div className="flex gap-3">
                  {visibleButtons.map((btn) => (
                    <a
                      key={btn.id}
                      className={btn.variant === "primary" ? "pill blue" : "pill"}
                      href={btn.url}
                      target={btn.openInNewTab ? "_blank" : undefined}
                      rel={btn.openInNewTab ? "noopener noreferrer" : undefined}
                    >
                      {btn.label}
                    </a>
                  ))}
                </div>
              </div>
              <Bench data={data.developerWorkspace} />
            </div>
            <footer>
              <a href="/about">
                <b>{hero.footerLabel}</b>　·　{hero.footerHint}
              </a>
              <button aria-pressed={motion} onClick={() => A(!motion)}>
                Motion {motion ? "on" : "off"}
              </button>
            </footer>
          </>
        )}
      </div>
      {mounted && <Dock active={active} siteSettings={data.siteSettings} />}
      {isSectionVisible("about") && (mounted || !entry || entry === "about") && (
        <About
          motion={motion}
          about={data.about}
          socialLinks={data.siteSettings.socialLinks}
        />
      )}
      {isSectionVisible("skills") && (mounted || !entry || entry === "skills") && (
        <Table
          skills={data.skills}
          categories={data.skillCategories}
          headers={data.siteSettings.sectionHeaders}
        />
      )}
      {isSectionVisible("projects") &&
        (mounted || !entry || entry === "projects") && (
          <Work
            motion={motion}
            projects={data.projects}
            ownerName={data.siteSettings.ownerName}
            headers={data.siteSettings.sectionHeaders}
            initialSlug={initialProjectSlug}
            previewMode={previewMode}
            jump={(top) => {
              if (wheel.current) {
                wheel.current.reset();
                wheel.current.scrollTo(top, { immediate: true });
              } else window.scrollTo({ top, behavior: "instant" });
              ScrollTrigger.update();
            }}
          />
        )}
      {isSectionVisible("learning") &&
        (mounted || !entry || entry === "learning") && (
          <Learning
            items={data.learning}
            headers={data.siteSettings.sectionHeaders}
          />
        )}
      {isSectionVisible("journey") &&
        (mounted || !entry || entry === "journey") && (
          <Journey
            experiences={data.experiences}
            education={data.education}
            headers={data.siteSettings.sectionHeaders}
          />
        )}
      {isSectionVisible("achievements") &&
        (mounted || !entry || entry === "achievements") && (
          <Highlights
            motion={motion}
            achievements={data.achievements}
            headers={data.siteSettings.sectionHeaders}
          />
        )}
      {isSectionVisible("contact") &&
        data.contactSettings.isVisible &&
        (mounted || !entry || entry === "contact") && (
          <Contact
            motion={motion}
            contact={data.contactSettings}
            socialLinks={data.siteSettings.socialLinks}
            footerText={data.siteSettings.footerText}
            copyrightText={data.siteSettings.copyrightText}
            backToTopLabel={data.siteSettings.backToTopLabel}
          />
        )}
    </main>
  );
}
