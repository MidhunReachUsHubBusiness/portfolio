import { useEffect, useState, type RefObject } from "react";
import type Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { PortfolioPayload } from "@portfolio/cms";
import {
  getRouteMetaValues,
  pages,
  sectionId,
  type Route,
} from "./routes";

export function useNavigation(
  wheel: RefObject<Lenis | null>,
  data: PortfolioPayload,
  previewMode = false,
) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const visibleSet = new Set<string>(
      data.siteSettings.sections
        .filter((s) => s.isVisible)
        .map((s) => s.key),
    );
    const activeRoutes = (Object.keys(pages) as Route[]).filter(
      (r) => r === "" || visibleSet.has(r),
    );

    let path = location.pathname;
    const restoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    let targeting = false;
    let frame = 0;

    function activate(route: Route) {
      setActive(route ? sectionId(route) : "");
      if (previewMode) return;
      const meta = getRouteMetaValues(data, route);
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
      for (const key of activeRoutes) {
        if (!key) continue;
        const el = document.getElementById(sectionId(key));
        if (el && el.getBoundingClientRect().top <= innerHeight * 0.4)
          route = key;
      }
      if (
        visibleSet.has("contact") &&
        scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      ) {
        route = "contact";
      }
      const next = "/" + route;
      if (next === path) return;
      path = next;
      if (!previewMode) {
        history.replaceState(history.state, "", path + location.search);
      }
      activate(route);
    }

    function interrupt() {
      targeting = false;
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(sync);
    }

    function navigate(instant: boolean, overrideRoute?: Route) {
      const resolvedPath =
        overrideRoute !== undefined
          ? "/" + overrideRoute
          : location.pathname.startsWith("/projects/")
            ? "/projects"
            : location.pathname;
      path = resolvedPath;
      const route = path.slice(1) as Route;
      if (!activeRoutes.includes(route)) return;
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
        a.hash
      )
        return;
      const targetRoute = a.pathname.slice(1) as Route;
      if (!activeRoutes.includes(targetRoute)) return;
      e.preventDefault();
      if (!previewMode && a.pathname !== location.pathname)
        history.pushState({}, "", a.pathname);
      navigate(false, targetRoute);
    }

    const pop = () => {
      if (!previewMode && !history.state?.preview && path !== location.pathname)
        navigate(true);
    };

    const init = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (!previewMode && !history.state?.preview) navigate(true);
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
  }, [wheel, data, previewMode]);
  return active;
}
