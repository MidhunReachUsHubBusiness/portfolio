import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { PublicProjectItem, SectionHeadersData } from "@portfolio/cms";
import { ribbon } from "./ribbon";
import { Preview } from "./preview";

export default function Work({
  motion,
  jump,
  projects,
  ownerName,
  headers,
  initialSlug,
  previewMode = false,
}: {
  motion: boolean;
  jump: (top: number) => void;
  projects: PublicProjectItem[];
  ownerName: string;
  headers: SectionHeadersData;
  initialSlug?: string;
  previewMode?: boolean;
}) {
  const [index, set] = useState(0);
  const [open, display] = useState<number | null>(null);
  const root = useRef<HTMLElement>(null),
    trigger = useRef<ScrollTrigger | null>(null);
  const mesh = useRef<ReturnType<typeof ribbon>>(undefined);
  const safeIndex = projects.length > 0 ? Math.min(index, projects.length - 1) : 0;

  const dismiss = useCallback(() => {
    display(null);
    if (!previewMode) {
      document.title = `Projects | ${ownerName}`;
    }
  }, [ownerName, previewMode]);

  function inspect(i: number) {
    const item = projects[i];
    if (!item) return;
    if (!previewMode) {
      history.pushState(
        { ...history.state, preview: item.slug },
        "",
        "/projects/" + item.slug,
      );
    }
    display(i);
  }

  function paint(n: number) {
    mesh.current?.update(n);
    set(Math.round(n));
  }

  function go(n: number) {
    const t = trigger.current;
    if (t && projects.length > 1) {
      jump(t.start + ((t.end - t.start) * n) / (projects.length - 1));
    }
    paint(n);
  }

  useEffect(() => {
    function forward() {
      const n = projects.findIndex((p) => p.slug === history.state?.preview);
      if (n >= 0) display(n);
    }
    window.addEventListener("popstate", forward);
    return () => window.removeEventListener("popstate", forward);
  }, [projects]);

  useEffect(() => {
    const scene = root.current;
    if (!scene || projects.length === 0) return;
    const m = (mesh.current = ribbon(
      scene.querySelector(".ribbon")!,
      motion,
      go,
      projects,
    ));
    const span = Math.max(1, projects.length - 1);
    const update = (s: ScrollTrigger) =>
      paint(projects.length > 1 ? s.progress * span : 0);
    if (motion && projects.length > 1) {
      trigger.current = ScrollTrigger.create({
        trigger: scene,
        start: "top top",
        end: "bottom bottom",
        onUpdate: update,
        onRefresh: update,
      });
    }
    paint(
      trigger.current && projects.length > 1
        ? trigger.current.progress * span
        : safeIndex,
    );
    return () => {
      trigger.current?.kill();
      trigger.current = null;
      m?.destroy();
    };
  }, [motion, projects]);

  useEffect(() => {
    const targetSlug =
      initialSlug ||
      (location.pathname.startsWith("/projects/")
        ? location.pathname.slice("/projects/".length)
        : "");
    if (!targetSlug) return;
    const n = projects.findIndex(
      (p) => p.slug.toLowerCase() === targetSlug.toLowerCase(),
    );
    if (n < 0) return;
    const id = requestAnimationFrame(() => {
      if (!previewMode) {
        history.replaceState(
          { ...history.state, preview: null },
          "",
          "/projects",
        );
      }
      ScrollTrigger.refresh();
      root.current?.scrollIntoView();
      go(n);
      inspect(n);
    });
    return () => cancelAnimationFrame(id);
  }, [initialSlug, projects, previewMode]);

  const p = projects[safeIndex];
  const hasSequence = motion && projects.length > 1;

  return (
    <section
      ref={root}
      id="work"
      className={hasSequence ? "sequence" : ""}
      style={
        { "--count": Math.max(0, projects.length - 1) } as React.CSSProperties
      }
    >
      {projects.length > 0 && (
        <noscript>
          <div className="fallbackNav">
            {projects.map((proj) => (
              <a
                key={proj.id}
                href={
                  proj.liveUrl ||
                  proj.demoUrl ||
                  (proj.artKey ? "/demos/" + proj.artKey + ".html" : "/projects/" + proj.slug)
                }
              >
                {proj.title} — {proj.category}
              </a>
            ))}
          </div>
        </noscript>
      )}
      <div className="panorama">
        <small>{headers.projectsEyebrow}</small>
        {projects.length === 0 ? (
          <div className="emptyWork">
            <h2>{headers.projectsEmptyTitle}</h2>
            <p>{headers.projectsEmptyBody}</p>
          </div>
        ) : (
          <>
            <div className="ribbon">
              <canvas aria-hidden />
              {projects.map((item, i) => {
                const thumb =
                  item.thumbnailImageUrl ||
                  item.coverImageUrl ||
                  (item.artKey ? "/demos/" + item.artKey + ".jpg" : "");
                return (
                  <button
                    key={item.id}
                    className={safeIndex === i ? "launch" : ""}
                    aria-label={"Open " + item.title + " preview"}
                    onClick={(e) => {
                      e.currentTarget.focus({ preventScroll: true });
                      inspect(i);
                    }}
                  >
                    {thumb && <img src={thumb} alt="" draggable={false} />}
                  </button>
                );
              })}
            </div>
            <div className="selector">
              {projects.map((item, i) => (
                <button
                  key={item.id}
                  aria-label={"Show " + item.title}
                  aria-pressed={safeIndex === i}
                  onClick={() => go(i)}
                >
                  {String(i + 1).padStart(2, "0")}
                </button>
              ))}
              <article aria-live="polite">
                <h2>{p?.title}</h2>
              </article>
            </div>
          </>
        )}
      </div>
      {open !== null && projects[open] && (
        <Preview
          item={projects[open]}
          ownerName={ownerName}
          dismiss={dismiss}
          previewMode={previewMode}
        />
      )}
    </section>
  );
}
