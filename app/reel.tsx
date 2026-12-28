import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Preview } from "./preview";
import { useCallback } from "react";
import { projects } from "./content";
export default function Work({
  motion,
  jump,
}: {
  motion: boolean;
  jump: (top: number) => void;
}) {
  const [index, set] = useState(0);
  const [open, display] = useState<number | null>(null);
  const dismiss = useCallback(() => display(null), []);
  function inspect() {
    history.pushState(
      { ...history.state, preview: projects[index].art },
      "",
      location.href,
    );
    display(index);
  }
  useEffect(() => {
    const forward = () => {
      const n = projects.findIndex((p) => p.art === history.state?.preview);
      if (n >= 0) display(n);
    };
    window.addEventListener("popstate", forward);
    return () => window.removeEventListener("popstate", forward);
  }, []);
  const root = useRef<HTMLElement>(null),
    trigger = useRef<ScrollTrigger | null>(null);
  const selected = useRef(0);
  useEffect(() => {
    if (!motion) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width:900px) and (min-height:650px)", () => {
      const scene = root.current!;
      const plates = Array.from(scene.querySelectorAll<HTMLElement>(".plate"));
      const meter = scene.querySelector<HTMLElement>(".meter b")!;
      const last = projects.length - 1;
      function paint(t: number) {
        const current = Math.round(t);
        if (selected.current !== current) {
          selected.current = current;
          set(current);
        }
        meter.style.transform = `scaleX(${(1 + t) / projects.length})`;
        plates.forEach((el, i) => {
          // Place the pages along an arc in depth. The outgoing surface passes
          // above the eye while the next rises from below the vanishing point.
          const d = Math.max(-1.2, Math.min(1.7, i - t));
          const bend = Math.sin(d * 1.28);
          const depth = d < 0 ? -d * 360 : -d * 540;
          el.style.transform = `translate3d(${bend * 8}%,${bend * 96}%,${depth}px) rotateX(${-bend * 48}deg) rotateY(${-8 + 12 * bend}deg) rotateZ(${-3 + 6 * bend}deg)`;
          el.style.opacity = String(
            Math.max(0, Math.min(1, 1.45 - Math.abs(d) * (d < 0 ? 1.75 : 1.1))),
          );
          el.style.zIndex = String(10 - i);
          const sheet = el.firstElementChild as HTMLElement;
          sheet.style.transform = `translateY(${-d * 6}%) scale(1.1)`;
        });
      }
      const st = ScrollTrigger.create({
        trigger: scene,
        start: "top top",
        end: "bottom bottom",
        invalidateOnRefresh: true,
        onUpdate: (s) => paint(s.progress * last),
        onRefresh: (s) => paint(s.progress * last),
      });
      trigger.current = st;
      paint(st.progress * last);
      return () => {
        trigger.current = null;
        plates.forEach((el) => {
          el.removeAttribute("style");
          el.firstElementChild?.removeAttribute("style");
        });
        meter.removeAttribute("style");
      };
    });
    return () => {
      mm.revert();
    };
  }, [motion]);
  function go(n: number) {
    const t = trigger.current;
    if (t) jump(t.start + ((t.end - t.start) * n) / (projects.length - 1));
    selected.current = n;
    set(n);
  }
  const p = projects[index];
  return (
    <section
      ref={root}
      id="work"
      className={motion ? "sequence" : ""}
      style={{ "--count": projects.length - 1 } as React.CSSProperties}
    >
      <noscript>
        <div className="fallbackNav">
          {projects.map((p) => (
            <a key={p.art} href={p.url || "/demos/" + p.art + ".html"}>
              {p.title} — {p.kind}
            </a>
          ))}
        </div>
      </noscript>
      <div className="stickyWork">
        <div className="reelTitle">
          <small>03　──　Selected work</small>
          <h2>
            Things I’ve <i>built.</i>
          </h2>
        </div>
        <div className="stage">
          <button
            className="visual"
            aria-label={"Open " + p.title + " preview"}
            onClick={inspect}
          >
            {projects.map((item, i) => (
              <span
                aria-hidden
                key={item.art}
                className="plate"
                data-current={index === i}
              >
                <img
                  src={"/demos/" + item.art + ".jpg"}
                  alt=""
                  draggable={false}
                />
              </span>
            ))}
          </button>
          <article aria-live="polite">
            <small>
              Sample project　/　0{index + 1} of 0{projects.length}
            </small>
            <h2>
              <button className="projectTitle" onClick={inspect}>
                {p.title}
              </button>
            </h2>
            <p>{p.summary}</p>
            <div className="stack">{p.stack}</div>
            <button className="launch" onClick={inspect}>
              View project ↗
            </button>
            <details key={index}>
              <summary>Project details</summary>
              {p.detail} {p.url && <a href={p.url}>Open ↗</a>}
            </details>
          </article>
        </div>
        <div className="reelNav">
          {projects.map((item, i) => (
            <button
              key={i}
              aria-label={"Show " + item.title}
              aria-pressed={index === i}
              onClick={() => go(i)}
            >
              0{i + 1}
            </button>
          ))}
          <span
            className="meter"
            style={
              {
                "--portion": (index + 1) / projects.length,
              } as React.CSSProperties
            }
          >
            <b />
          </span>
        </div>
      </div>
      {open !== null && <Preview item={projects[open]} dismiss={dismiss} />}
    </section>
  );
}
