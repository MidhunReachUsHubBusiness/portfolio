"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LoadingSignal } from "./loading-signal";
import Work from "./reel";
import { useNavigation } from "./navigation";
import { type Route, pages } from "./routes";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile as me } from "./content";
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

const nav = ["About", "Skills", "Work", "Journey", "Contact"];
function Bench() {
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
      <small>01 — DEV DESK</small>
      <div className="base" />
      <div className="code">
        <header>● ● ●　workspace.ts</header>
        <pre>{`// idea into product
const project = {
  design: 'intentional',
  code: 'clean',
  motion: 'meaningful'
};

build(project);`}</pre>
      </div>
      <div className="ui">
        <header>● ● ●　　 dashboard.tsx</header>
        <strong>Product overview</strong>
        <hr />
        <div className="chart">
          <div>
            {[30, 65, 48, 86, 74].map((n) => (
              <i key={n} style={{ height: n + "%" }} />
            ))}
          </div>
          <aside>
            <b />
          </aside>
        </div>
        <hr />
      </div>
      <em>IDEA → BUILD</em>
      <p>
        Move your pointer over the workbench
        <br />
        on desktop to explore the depth.
      </p>
    </div>
  );
}
export default function Home({ entry }: { entry: Route }) {
  const [mounted, mark] = useState(false);
  const wheel = useRef<Lenis | null>(null);
  const [dark, theme] = useState(false);
  const [menu, M] = useState(false),
    [motion, A] = useState(false);
  useLayoutEffect(() => {
    mark(true);
    gsap.registerPlugin(ScrollTrigger);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () =>
      A(
        !media.matches &&
          !(
            navigator.hardwareConcurrency && navigator.hardwareConcurrency < 3
          ) &&
          !(navigator as Navigator & { connection?: { saveData: boolean } })
            .connection?.saveData,
      );
    const preference = matchMedia("(prefers-color-scheme:dark)");
    const applyMode = () =>
      theme(
        (new URLSearchParams(location.search).get("theme") ??
          localStorage.getItem("mode") ??
          (preference.matches ? "dark" : "light")) === "dark",
      );
    applyMode();
    preference.addEventListener("change", applyMode);
    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      preference.removeEventListener("change", applyMode);
    };
  }, []);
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
      gsap.fromTo(
        ".spine",
        { "--fill": "0%" },
        {
          "--fill": "100%",
          ease: "none",
          scrollTrigger: {
            trigger: ".spine",
            start: "top 65%",
            end: "bottom 65%",
            scrub: true,
          },
        },
      );
    });
    return () => {
      desktop.revert();
      lines.revert();
      ctx.revert();
      stop?.();
    };
  }, [motion]);
  const active = useNavigation(wheel);
  return (
    <main id="top" data-theme={dark ? "dark" : "light"}>
      {!entry && <LoadingSignal />}
      <noscript>
        <style>
          {
            ".mode,#toggle,.links,.hero footer button,#contact form,.filters,.reelNav,.launch{display:none!important}.hero{min-height:auto}"
          }
        </style>
        <div className="fallbackNav">
          {Object.keys(pages).map((slug) => (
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
            <svg viewBox="0 0 56 40" fill="currentColor" aria-hidden="true">
              <path d="M1 38 8 2h9l11 19L40 2h9L30 33h-5L14 15l-4 23Z" />
              <path fill="var(--signal)" d="m43 17 7-12 5 33H46Z" />
            </svg>
          </a>
          <button id="toggle" aria-expanded={menu} onClick={() => M(!menu)}>
            {menu ? "Close" : "Menu"}
          </button>
          <div className={menu ? "links open" : "links"}>
            {nav.map((n) => (
              <a
                key={n}
                onClick={() => M(false)}
                href={n === "Work" ? "/projects" : "/" + n.toLowerCase()}
              >
                {n}
              </a>
            ))}
          </div>
          <button
            className="mode"
            aria-label={"Theme · " + (dark ? "Dark" : "Light")}
            aria-pressed={dark}
            onClick={() => {
              theme(!dark);
              localStorage.setItem("mode", dark ? "light" : "dark");
              const u = new URL(location.href);
              u.searchParams.delete("theme");
              history.replaceState(history.state, "", u);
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
                <small>
                  {me.name} · {me.role}
                </small>
                <h1>
                  Built to
                  <br />
                  make things
                  <br />
                  <i>work.</i>
                </h1>
                <p>
                  From the first line of code to the final interaction.
                  <br />
                  <strong>Software, design and the web.</strong>
                </p>
                <div className="flex gap-3">
                  <a className="pill blue" href="/projects">
                    Explore selected work
                  </a>
                  <a className="pill" href="/about">
                    Get to know me
                  </a>
                </div>
              </div>
              <Bench />
            </div>
            <footer>
              <a href="/about">
                <b>01 / Portfolio</b>　·　scroll to explore
              </a>
              <button aria-pressed={motion} onClick={() => A(!motion)}>
                Motion {motion ? "on" : "off"}
              </button>
            </footer>
          </>
        )}
      </div>
      {mounted && <Dock active={active} />}
      {(mounted || !entry || entry === "about") && <About motion={motion} />}
      {(mounted || !entry || entry === "skills") && <Table />}
      {(mounted || !entry || entry === "projects") && (
        <Work
          motion={motion}
          jump={(top) => {
            if (wheel.current) {
              wheel.current.reset();
              wheel.current.scrollTo(top, { immediate: true });
            } else window.scrollTo({ top, behavior: "instant" });
            ScrollTrigger.update();
          }}
        />
      )}
      {(mounted || !entry || entry === "learning") && <Learning />}
      {(mounted || !entry || entry === "journey") && <Journey />}
      {(mounted || !entry || entry === "achievements") && (
        <Highlights motion={motion} />
      )}
      {(mounted || !entry || entry === "contact") && (
        <Contact motion={motion} />
      )}
    </main>
  );
}
