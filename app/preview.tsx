import { EmberIcon } from "./ember";
import { useEffect, useRef, useState } from "react";
import { projects } from "./content";

export function Preview({
  item,
  dismiss,
}: {
  item: (typeof projects)[number];
  dismiss: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [fallback, showFallback] = useState(item.url !== "" && !item.embed);
  const url = item.url || "/demos/" + item.art + ".html";
  useEffect(() => {
    const panel = dialog.current!;
    const y = window.scrollY;
    const previous = document.activeElement as HTMLElement;
    const old = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.title = item.title + " · Projects | Midhun M";
    const rect = previous?.getBoundingClientRect();
    panel.showModal();
    if (rect?.width) {
      const w = panel.offsetWidth,
        h = panel.offsetHeight;
      panel.style.setProperty(
        "--from",
        "translate(" +
          (rect.x + rect.width / 2 - innerWidth / 2) +
          "px," +
          (rect.y + rect.height / 2 - innerHeight / 2) +
          "px) scale(" +
          rect.width / w +
          "," +
          rect.height / h +
          ")",
      );
    }
    function back() {
      if (history.state?.preview === item.art) return;
      panel.classList.add("leaving");
      const animations = panel.getAnimations();
      Promise.allSettled(animations.map((a) => a.finished)).then(() => {
        if (panel.open) dismiss();
      });
    }
    window.addEventListener("popstate", back);
    return () => {
      window.removeEventListener("popstate", back);
      panel.close();
      document.documentElement.style.overflow = old;
      window.scrollTo({ top: y, behavior: "instant" });
      previous?.focus({ preventScroll: true });
    };
  }, [item, dismiss]);
  function close() {
    if (history.state?.preview === item.art) history.back();
    else dismiss();
  }
  return (
    <dialog
      ref={dialog}
      className="preview"
      aria-labelledby="demo-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <img className="caseCover" src={"/demos/" + item.art + ".jpg"} alt="" />
      <button className="closeCase" aria-label="Close preview" onClick={close}>
        ×
      </button>
      <div className="toolbar">
        <button onClick={close}>← Back</button>
        <strong id="demo-title">{item.title}</strong>
        <small>Sample project / {item.kind}</small>
        <p>{item.summary}</p>
        <p>{item.detail}</p>
        <div className="tags">
          {item.stack.split(" · ").map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <a
          className="pill blue"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {item.url ? "Visit Website ↗" : "Full local demo ↗"}
        </a>
      </div>
      <div className="caseMedia" data-lenis-prevent="">
        <div className="chrome">
          <div className="cameo" aria-hidden>
            <EmberIcon mood="happy" />
          </div>
          <span>● ● ●</span>{" "}
          {item.url ? new URL(url).hostname : "Local sample / " + item.title}
          {item.url && item.embed && (
            <button onClick={() => showFallback(!fallback)}>
              {fallback ? "Retry preview" : "Preview blocked?"}
            </button>
          )}
        </div>
        {fallback ? (
          <div className="blocked">
            The site may restrict embedded viewing. Choose Visit Website to open
            it directly.
          </div>
        ) : (
          <iframe
            title={item.title + " website"}
            src={url}
            referrerPolicy="no-referrer"
            onLoad={(e) => {
              if (!item.url)
                e.currentTarget.contentWindow?.addEventListener(
                  "keydown",
                  (ev) => {
                    if (ev.key === "Escape") {
                      ev.preventDefault();
                      close();
                    }
                  },
                );
            }}
          />
        )}
        <img
          src={"/demos/" + item.art + ".jpg"}
          alt={item.title + " interface overview"}
        />
      </div>
    </dialog>
  );
}
