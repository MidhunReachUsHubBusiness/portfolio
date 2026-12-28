import { useEffect, useRef, useState } from "react";
import { ribbon } from "./ribbon";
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
  const root = useRef<HTMLElement>(null),
    trigger = useRef<ScrollTrigger | null>(null);
  const mesh = useRef<ReturnType<typeof ribbon>>(undefined);
  const dismiss = useCallback(() => {
    display(null);
    document.title = "Projects | Midhun M";
  }, []);
  function inspect(i: number) {
    const item = projects[i];
    history.pushState(
      { ...history.state, preview: item.art },
      "",
      "/projects/" + item.title.toLowerCase(),
    );
    display(i);
  }
  function paint(n: number) {
    mesh.current?.update(n);
    set(Math.round(n));
  }
  function go(n: number) {
    const t = trigger.current;
    if (t) jump(t.start + ((t.end - t.start) * n) / (projects.length - 1));
    paint(n);
  }
  useEffect(() => {
    function forward() {
      const n = projects.findIndex((p) => p.art === history.state?.preview);
      if (n >= 0) display(n);
    }
    window.addEventListener("popstate", forward);
    return () => window.removeEventListener("popstate", forward);
  }, []);
  useEffect(() => {
    const scene = root.current!;
    const m = (mesh.current = ribbon(
      scene.querySelector(".ribbon")!,
      motion,
      go,
    ));
    const update = (s: ScrollTrigger) =>
      paint(s.progress * (projects.length - 1));
    if (motion)
      trigger.current = ScrollTrigger.create({
        trigger: scene,
        start: "top top",
        end: "bottom bottom",
        onUpdate: update,
        onRefresh: update,
      });
    paint(
      trigger.current
        ? trigger.current.progress * (projects.length - 1)
        : index,
    );
    return () => {
      trigger.current?.kill();
      trigger.current = null;
      m?.destroy();
    };
  }, [motion]);
  useEffect(() => {
    const n = projects.findIndex(
      (p) => location.pathname === "/projects/" + p.title.toLowerCase(),
    );
    if (n < 0) return;
    const id = requestAnimationFrame(() => {
      history.replaceState(
        { ...history.state, preview: null },
        "",
        "/projects",
      );
      ScrollTrigger.refresh();
      root.current?.scrollIntoView();
      go(n);
      inspect(n);
    });
    return () => cancelAnimationFrame(id);
  }, []);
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
      <div className="panorama">
        <small>03　/　Selected work　·　Sample projects</small>
        <div className="ribbon">
          <canvas aria-hidden />
          {projects.map((item, i) => (
            <button
              key={item.art}
              className={index === i ? "launch" : ""}
              aria-label={"Open " + item.title + " preview"}
              onClick={(e) => {
                e.currentTarget.focus({ preventScroll: true });
                inspect(i);
              }}
            >
              <img
                src={"/demos/" + item.art + ".jpg"}
                alt=""
                draggable={false}
              />
            </button>
          ))}
        </div>
        <div className="selector">
          {projects.map((item, i) => (
            <button
              key={item.art}
              aria-label={"Show " + item.title}
              aria-pressed={index === i}
              onClick={() => go(i)}
            >
              0{i + 1}
            </button>
          ))}
          <article aria-live="polite">
            <h2>{p.title}</h2>
          </article>
        </div>
      </div>
      {open !== null && <Preview item={projects[open]} dismiss={dismiss} />}
    </section>
  );
}
