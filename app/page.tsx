"use client";
import { useEffect, useRef, useState } from "react";
import Work from "./reel";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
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
  const wheel = useRef<gsap.core.Tween | null>(null);
  const [studio, theme] = useState(true);
  const [menu, M] = useState(false),
    [motion, A] = useState(false);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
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
          let target = 0;
          function cancel() {
            wheel.current?.kill();
            wheel.current = null;
          }
          function easeWheel(event: WheelEvent) {
            // Leave zoom, horizontal gestures and nested scrollers to the browser.
            if (
              !event.cancelable ||
              event.defaultPrevented ||
              event.ctrlKey ||
              event.shiftKey ||
              event.metaKey ||
              !event.deltaY ||
              Math.abs(event.deltaX) >= Math.abs(event.deltaY)
            )
              return;
            for (const el of event.composedPath()) {
              if (el === document.body) break;
              if (
                el instanceof HTMLElement &&
                el.scrollHeight > el.clientHeight &&
                /auto|scroll/.test(getComputedStyle(el).overflowY)
              ) {
                cancel();
                return;
              }
            }
            const unit =
              event.deltaMode === 1
                ? 16
                : event.deltaMode === 2
                  ? innerHeight
                  : 1;
            const limit = document.documentElement.scrollHeight - innerHeight;
            const from = wheel.current ? target : scrollY;
            target = gsap.utils.clamp(
              0,
              Math.max(0, limit),
              from + event.deltaY * unit,
            );
            cancel();
            if (target === scrollY) return;
            event.preventDefault();
            wheel.current = gsap.to(window, {
              scrollTo: { y: target, autoKill: true, onAutoKill: cancel },
              duration: 0.42,
              ease: "power3.out",
              onUpdate: () => ScrollTrigger.update(),
              onComplete: () => {
                wheel.current = null;
              },
            });
          }
          window.addEventListener("wheel", easeWheel, { passive: false });
          window.addEventListener("keydown", cancel);
          window.addEventListener("pointerdown", cancel);
          return () => {
            cancel();
            window.removeEventListener("wheel", easeWheel);
            window.removeEventListener("keydown", cancel);
            window.removeEventListener("pointerdown", cancel);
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
          wheel.current?.kill();
          wheel.current = null;
          window.scrollTo({ top, behavior: "instant" });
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
