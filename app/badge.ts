import { useEffect, useRef } from "react";
import gsap from "gsap";

export function useBadge(motion: boolean) {
  const rig = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  useEffect(() => {
    if (!motion) return;
    const node = rig.current!,
      button = node.querySelector("button")!;
    let visible = false;
    let start: number | null = null,
      angle = -2,
      velocity = 0,
      goal = -2,
      frame = 0,
      last = 0;
    // Integrate the pendulum in small steps so slow frames don't amplify the swing.
    function tick(now: number) {
      let left = Math.min(0.05, (now - last) / 1000);
      last = now;
      while (left > 0) {
        const dt = Math.min(left, 1 / 120);
        const held = start !== null;
        if (!held) goal = -1.5 + 1.4 * Math.sin(now * 0.0026);
        velocity +=
          ((goal - angle) * (held ? 330 : 68) - velocity * (held ? 31 : 5.6)) *
          dt;
        angle += velocity * dt;
        left -= dt;
      }
      node.style.transform = `rotateZ(${angle}deg)`;
      node.style.setProperty("--tilt", angle * 0.8 + "deg");
      node.style.setProperty("--shine", 50 + angle * 3 + "%");
      frame = visible ? requestAnimationFrame(tick) : 0;
    }
    function wake() {
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    let armed = true;
    const entry = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || entry.intersectionRatio === 0) {
          armed = true;
          visible = false;
          cancelAnimationFrame(frame);
          frame = 0;
          return;
        }
        if (!armed || entry.intersectionRatio < 0.04) return;
        visible = true;
        armed = false;
        gsap.killTweensOf(node);
        angle = 12;
        velocity = 0;
        goal = -2;
        wake();
        gsap.fromTo(
          node,
          { translate: "0 -130px", opacity: 0 },
          {
            translate: "0 0px",
            opacity: 1,
            duration: 0.78,
            ease: "bounce.out",
            clearProps: "translate,opacity",
          },
        );
      },
      { threshold: [0, 0.04] },
    );
    entry.observe(node.closest("section")!);
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      dragged.current = false;
      start = e.clientX;
      button.setPointerCapture(e.pointerId);
    }
    function move(e: PointerEvent) {
      if (start === null || !e.isPrimary) return;
      const dx = e.clientX - start;
      if (Math.abs(dx) > 5) dragged.current = true;
      goal = gsap.utils.clamp(-16, 16, -2 - dx * 0.14);
      wake();
    }
    function release() {
      start = null;
      goal = -2;
      wake();
    }
    button.addEventListener("pointerdown", down);
    button.addEventListener("pointermove", move);
    button.addEventListener("lostpointercapture", release);
    return () => {
      cancelAnimationFrame(frame);
      entry.disconnect();
      gsap.killTweensOf(node);
      node.removeAttribute("style");
      dragged.current = false;
      button.removeEventListener("pointerdown", down);
      button.removeEventListener("pointermove", move);
      button.removeEventListener("lostpointercapture", release);
    };
  }, [motion]);
  return { rig, dragged };
}
