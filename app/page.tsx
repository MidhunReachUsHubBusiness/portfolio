"use client";
import { useEffect, useRef, useState } from "react";
import Work from "./reel";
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
      <small>DEV / DESK</small>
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
        <header>● ● ●</header>
        <strong>Product interface</strong>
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
export default function Home() {
  const wheel = useRef<Lenis | null>(null);
  const [studio, theme] = useState(true);
  const [menu, M] = useState(false),
    [motion, A] = useState(false);
  useEffect(() => {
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
    theme(new URLSearchParams(location.search).get("theme") !== "original");
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    document.body.classList.toggle("still", !motion);
    if (!motion) return;
    const ctx = gsap.context(() => {
      for (const selector of [
        ".intro",
        ".elements>*",
        ".event",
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
          const scroll = new Lenis({
            lerp: 0.145,
            syncTouch: false,
            allowNestedScroll: true,
            virtualScroll: ({ event }) =>
              !("ctrlKey" in event && (event.ctrlKey || event.shiftKey)),
          });
          const tick = (time: number) => scroll.raf(time * 1000);
          wheel.current = scroll;
          const cancel = () => scroll.reset();
          scroll.on("scroll", () => ScrollTrigger.update());
          gsap.ticker.add(tick);
          window.addEventListener("keydown", cancel);
          window.addEventListener("pointerdown", cancel);
          return () => {
            window.removeEventListener("keydown", cancel);
            window.removeEventListener("pointerdown", cancel);
            gsap.ticker.remove(tick);
            wheel.current = null;
            scroll.destroy();
          };
        },
      );
    const lines = gsap.matchMedia().add("(min-width:801px)", () => {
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
  return (
    <main id="top" data-theme={studio ? "studio" : "original"}>
      <div className="hero">
        <nav
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              M(false);
              document.getElementById("toggle")?.focus();
            }
          }}
        >
          <a className="logo" href="#top">
            midhun<i>.</i>
          </a>
          <button id="toggle" aria-expanded={menu} onClick={() => M(!menu)}>
            {menu ? "Close" : "Menu"}
          </button>
          <div className={menu ? "links open" : "links"}>
            {nav.map((n) => (
              <a key={n} onClick={() => M(false)} href={"#" + n.toLowerCase()}>
                {n}
              </a>
            ))}
          </div>
          <small>Portfolio / 02</small>
        </nav>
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
              <a className="pill blue" href="#work">
                Explore selected work
              </a>
              <a className="pill" href="#about">
                Get to know me
              </a>
            </div>
          </div>
          <Bench />
        </div>
        <footer>
          <a href="#about">
            <b>01 / Portfolio</b>　·　scroll to explore
          </a>
          <button aria-pressed={studio} onClick={() => theme(!studio)}>
            Theme · {studio ? "Studio" : "Original"}
          </button>
          <button aria-pressed={motion} onClick={() => A(!motion)}>
            Motion {motion ? "on" : "off"}
          </button>
        </footer>
      </div>
      <Dock />
      <About motion={motion} />
      <Table />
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
      <Learning />
      <Journey />
      <Highlights motion={motion} />
      <Contact />
    </main>
  );
}
