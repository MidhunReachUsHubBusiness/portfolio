import { useEffect, useState, type RefObject } from "react";
import type Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { metadataFor, pages, sectionId, type Route } from "./routes";

export function useNavigation(wheel: RefObject<Lenis | null>) {
  const [active, setActive] = useState("");
  useEffect(() => {
    let path = location.pathname;
    const restoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    let targeting = false;
    let frame = 0;
    function activate(route: Route) {
      setActive(route ? sectionId(route) : "");
      const meta = metadataFor(route);
      document.title = meta.title;
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute("content", meta.description);
    }
    function sync() {
      frame = 0;
      if (document.querySelector("dialog[open]") || history.state?.preview)
        return;
      if (targeting && wheel.current?.isScrolling === "smooth") return;
      targeting = false;
      let route: Route = "";
      // Use the section wrapper, which spans the whole pinned scene.
      for (const key of Object.keys(pages) as Route[]) {
        if (!key) continue;
        const el = document.getElementById(sectionId(key));
        if (el && el.getBoundingClientRect().top <= innerHeight * 0.4)
          route = key;
      }
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2)
        route = "contact";
      const next = "/" + route;
      if (next === path) return;
      path = next;
      history.replaceState(history.state, "", path + location.search);
      activate(route);
    }
    function interrupt() {
      targeting = false;
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(sync);
    }
    function navigate(instant: boolean) {
      path = location.pathname.startsWith("/projects/")
        ? "/projects"
        : location.pathname;
      const route = path.slice(1) as Route;
      if (!Object.hasOwn(pages, route)) return;
      const el = document.getElementById(sectionId(route));
      if (!el) return;
      targeting = false;
      activate(route);
      const top = route ? el.getBoundingClientRect().top + scrollY : 0;
      const focus = () => {
        el.tabIndex = -1;
        el.focus({ preventScroll: true });
      };
      if (wheel.current && !instant) {
        wheel.current.reset();
        targeting = true;
        wheel.current.scrollTo(top, {
          duration: Math.min(1.1, 0.45 + Math.abs(scrollY - top) / 9000),
          easing: (t) => 1 - (1 - t) ** 4,
          onComplete: () => {
            targeting = false;
            focus();
          },
        });
      } else {
        // Back can interrupt an in-flight Lenis transition.
        wheel.current?.reset();
        window.scrollTo({ top, behavior: "instant" });
        ScrollTrigger.update();
        if (!instant) focus();
      }
    }
    function click(e: MouseEvent) {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey
      )
        return;
      const a = e.target instanceof Element ? e.target.closest("a") : null;
      if (
        !a ||
        a.target ||
        a.hasAttribute("download") ||
        a.origin !== location.origin ||
        a.hash ||
        !Object.hasOwn(pages, a.pathname.slice(1))
      )
        return;
      e.preventDefault();
      if (a.pathname !== location.pathname)
        history.pushState({}, "", a.pathname);
      navigate(false);
    }
    const pop = () => {
      if (!history.state?.preview && path !== location.pathname) navigate(true);
    };
    const init = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (!history.state?.preview) navigate(true);
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      window.addEventListener("wheel", interrupt, { passive: true });
    });
    document.addEventListener("click", click);
    window.addEventListener("popstate", pop);
    return () => {
      cancelAnimationFrame(init);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("wheel", interrupt);
      document.removeEventListener("click", click);
      window.removeEventListener("popstate", pop);
      history.scrollRestoration = restoration;
    };
  }, [wheel]);
  return active;
}
