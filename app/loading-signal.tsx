"use client";
import { EmberIcon } from "./ember";
import { useEffect, useState } from "react";

export function LoadingSignal() {
  const [done, finish] = useState(false);
  useEffect(() => {
    if (done) return;
    const clear = () => finish(true);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Tab") clear();
    };
    const deadline = setTimeout(clear, 3000);
    if (document.readyState === "complete") clear();
    window.addEventListener("load", clear);
    window.addEventListener("keydown", key);
    window.addEventListener("wheel", clear);
    window.addEventListener("touchstart", clear);
    return () => {
      clearTimeout(deadline);
      window.removeEventListener("load", clear);
      window.removeEventListener("keydown", key);
      window.removeEventListener("wheel", clear);
      window.removeEventListener("touchstart", clear);
    };
  }, [done]);
  return (
    <div className="loadSignal" data-exit={done} aria-hidden={done}>
      <noscript>
        <style>{".loadSignal{display:none!important}"}</style>
      </noscript>
      <div className="runway" role="img" aria-label="Loading portfolio">
        <div className="runner">
          <EmberIcon mood="happy" />
        </div>
      </div>
      <button disabled={done} type="button" onClick={() => finish(true)}>
        Skip intro
      </button>
    </div>
  );
}
