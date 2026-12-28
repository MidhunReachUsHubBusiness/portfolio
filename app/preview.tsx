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
    panel.showModal();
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
      <div className="toolbar">
        <button onClick={close}>← Back</button>
        <strong id="demo-title">{item.title}</strong>
        <a
          className="pill blue"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {item.url ? "Visit Website ↗" : "Full local demo ↗"}
        </a>
      </div>
      <p>{item.detail}</p>
      <div className="chrome">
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
    </dialog>
  );
}
