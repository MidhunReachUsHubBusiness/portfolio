"use client";
import { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile as me, projects } from "./content";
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
const Art = dynamic(() => import("./art"), { ssr: false });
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
function Work({ motion }: { motion: boolean }) {
  const [index, set] = useState(0),
    [ready, R] = useState(false);
  const trigger = useRef<ScrollTrigger | null>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          R(Boolean(document.createElement("canvas").getContext("webgl2")));
          observer.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(document.querySelector("#work")!);
    const mm = gsap.matchMedia();
    if (motion)
      mm.add("(min-width: 900px) and (min-height: 650px)", () => {
        const st = ScrollTrigger.create({
          trigger: "#work",
          start: "top top",
          end: "+=" + (projects.length - 1) * 90 + "%",
          onUpdate: (self) => {
            const n = self.progress * (projects.length - 1);
            set(Math.round(n));
            const depth = Math.sin(n * Math.PI) ** 2;
            gsap.set(".stage", {
              z: -650 * depth,
              rotateX: -26 * depth,
              y: -50 * depth,
            });
          },
        });
        trigger.current = st;
        return () => {
          trigger.current = null;
          gsap.set(".stage", { clearProps: "transform" });
        };
      });
    return () => {
      observer.disconnect();
      mm.revert();
    };
  }, [motion]);
  function go(n: number) {
    set(n);
    const t = trigger.current;
    if (t)
      window.scrollTo({
        top: t.start + ((t.end - t.start) * n) / (projects.length - 1),
        behavior: "instant",
      });
  }
  const p = projects[index];
  return (
    <section
      id="work"
      className={motion ? "sequence" : ""}
      style={{ "--count": projects.length - 1 } as React.CSSProperties}
    >
      <div className="stickyWork">
        <div>
          <small>03　──　Selected work</small>
          <h2>
            Things I’ve <i>built.</i>
          </h2>
        </div>
        <div className="stage">
          <div className="visual">
            {ready ? <Art index={index} /> : <strong>0{index + 1}</strong>}
          </div>
          <article key={index} aria-live="polite">
            <small>
              Preview · {index + 1} / {projects.length}
            </small>
            <h2>{p.title}</h2>
            <p>{p.summary}</p>
            <details>
              <summary>Project details</summary>
              {p.detail} {p.url && <a href={p.url}>Open ↗</a>}
            </details>
          </article>
        </div>
        <div className="flex gap-3">
          {projects.map((p, i) => (
            <button
              key={i}
              aria-label={"Show " + p.title}
              aria-pressed={index === i}
              onClick={() => go(i)}
            >
              0{i + 1}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
export default function Home() {
  const [menu, M] = useState(false),
    [motion, A] = useState(false);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => A(!media.matches);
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
        ".lanyard",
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
              rotation: selector === ".lanyard" ? 14 : 0,
              rotationX: selector === ".elements>*" ? 65 : 0,
              duration: 0.55,
              stagger: 0.018,
              clearProps: "opacity,transform",
            }),
        });
      }
    });
    const stop = water();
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
      lines.revert();
      ctx.revert();
      stop?.();
    };
  }, [motion]);
  return (
    <main id="top">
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
          <button aria-pressed={motion} onClick={() => A(!motion)}>
            Motion {motion ? "on" : "off"}
          </button>
        </footer>
      </div>
      <Dock />
      <About />
      <Table />
      <Work motion={motion} />
      <Learning />
      <Journey />
      <Highlights motion={motion} />
      <Contact />
    </main>
  );
}
