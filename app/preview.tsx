import type { PublicProjectItem } from "@portfolio/cms";
import { EmberIcon } from "./ember";
import { useEffect, useRef, useState } from "react";

export function Preview({
  item,
  ownerName,
  dismiss,
  previewMode = false,
}: {
  item: PublicProjectItem;
  ownerName: string;
  dismiss: () => void;
  previewMode?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const resolvedPreviewUrl =
    (item.previewMode === "local-demo" ? item.demoUrl : "") ||
    item.previewUrl ||
    item.liveUrl ||
    item.demoUrl ||
    (item.artKey ? "/demos/" + item.artKey + ".html" : "");

  const isLocalOnly = !item.liveUrl && Boolean(resolvedPreviewUrl);
  const canTryIframe =
    item.previewAvailable &&
    item.previewMode !== "screenshot" &&
    item.previewMode !== "external-only" &&
    Boolean(resolvedPreviewUrl) &&
    (item.embedEnabled || item.previewMode === "local-demo" || isLocalOnly);

  const [fallback, showFallback] = useState(!canTryIframe);
  const coverImg =
    item.coverImageUrl ||
    item.thumbnailImageUrl ||
    (item.artKey ? "/demos/" + item.artKey + ".jpg" : "");
  const fallbackScreenshot = item.screenshotFallbackUrl || coverImg;
  const externalActionUrl = item.liveUrl || resolvedPreviewUrl;

  useEffect(() => {
    const panel = dialog.current!;
    const y = window.scrollY;
    const previous = document.activeElement as HTMLElement;
    const old = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    if (!previewMode) {
      document.title = `${item.title} · Projects | ${ownerName}`;
    }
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
      if (history.state?.preview === item.slug) return;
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
  }, [item, ownerName, dismiss, previewMode]);

  function close() {
    if (!previewMode && history.state?.preview === item.slug) history.back();
    else dismiss();
  }

  let chromeHost = "Local sample / " + item.title;
  if (item.liveUrl || (resolvedPreviewUrl && resolvedPreviewUrl.startsWith("http"))) {
    try {
      chromeHost = new URL(item.liveUrl || resolvedPreviewUrl).hostname;
    } catch {
      chromeHost = item.title;
    }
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
      {coverImg && <img className="caseCover" src={coverImg} alt="" />}
      <button className="closeCase" aria-label="Close preview" onClick={close}>
        ×
      </button>
      <div className="toolbar">
        <button onClick={close}>← Back</button>
        <strong id="demo-title">{item.title}</strong>
        <small>
          {item.isSample ? "Sample project / " : ""}
          {item.category}
        </small>
        <p>{item.shortDescription}</p>
        {item.fullDescription && <p>{item.fullDescription}</p>}
        {item.problemStatement && (
          <p>
            <b>Problem:</b> {item.problemStatement}
          </p>
        )}
        {item.solution && (
          <p>
            <b>Solution:</b> {item.solution}
          </p>
        )}
        {item.keyFeatures.length > 0 && (
          <ul className="caseList">
            {item.keyFeatures.map((feat, i) => (
              <li key={i}>{feat}</li>
            ))}
          </ul>
        )}
        <div className="tags">
          {item.techStack.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        {externalActionUrl && (
          <a
            className="pill blue"
            href={externalActionUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {item.liveUrl ? "Visit Website ↗" : "Full local demo ↗"}
          </a>
        )}
        {(item.githubUrl ||
          item.frontendRepoUrl ||
          item.backendRepoUrl ||
          item.customLinks.length > 0) && (
          <div className="tags">
            {item.githubUrl && (
              <a
                href={item.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub ↗
              </a>
            )}
            {item.frontendRepoUrl && (
              <a
                href={item.frontendRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Frontend Repo ↗
              </a>
            )}
            {item.backendRepoUrl && (
              <a
                href={item.backendRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Backend Repo ↗
              </a>
            )}
            {item.customLinks.map((cl) => (
              <a
                key={cl.id}
                href={cl.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {cl.label} ↗
              </a>
            ))}
          </div>
        )}
      </div>
      <div className="caseMedia" data-lenis-prevent="">
        {item.previewAvailable && (
          <div className="chrome">
            <div className="cameo" aria-hidden>
              <EmberIcon mood="happy" />
            </div>
            <span>● ● ●</span> {chromeHost}
            {item.liveUrl && item.embedEnabled && (
              <button onClick={() => showFallback(!fallback)}>
                {fallback ? "Retry preview" : "Preview blocked?"}
              </button>
            )}
          </div>
        )}
        {item.previewAvailable &&
          (fallback || !resolvedPreviewUrl ? (
            <div className="blocked">
              {item.liveUrl
                ? "The site may restrict embedded viewing. Choose Visit Website to open it directly."
                : "Screenshot preview displayed below."}
            </div>
          ) : (
            <iframe
              title={item.title + " website"}
              src={resolvedPreviewUrl}
              referrerPolicy="no-referrer"
              onLoad={(e) => {
                if (resolvedPreviewUrl.startsWith("/"))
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
          ))}
        {item.videoUrl && (
          <video
            src={item.videoUrl}
            controls
            style={{ width: "100%", marginTop: 18, borderRadius: 16 }}
          />
        )}
        {fallbackScreenshot && (
          <img
            src={fallbackScreenshot}
            alt={item.coverAlt || item.title + " interface overview"}
          />
        )}
        {[
          ...item.desktopScreenshots,
          ...item.mobileScreenshots,
          ...item.galleryImages,
        ].map((img) => (
          <img
            key={img.id + img.url}
            src={img.url}
            alt={img.alt || item.title}
          />
        ))}
      </div>
    </dialog>
  );
}
