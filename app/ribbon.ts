import type { PublicProjectItem } from "@portfolio/cms";
import { bindRefraction } from "./water";

// A texture is built once per project. Project vertical mesh strips onto a
// cylindrical surface and displace each edge independently with scroll speed.
export function ribbon(
  stage: HTMLElement,
  motion: boolean,
  move: (n: number) => void,
  projects: PublicProjectItem[],
) {
  const canvas = stage.querySelector("canvas");
  const ctx = canvas?.getContext("2d");
  const buttons = Array.from(stage.querySelectorAll("button"));
  if (!canvas || !ctx || projects.length === 0 || buttons.length === 0) {
    return {
      update() {},
      destroy() {},
    };
  }
  const count = buttons.length;
  let width = 0,
    height = 0,
    card = 0,
    goal = 0,
    pos = 0,
    speed = 0,
    phase = 0,
    frame = 0,
    last = 0,
    dead = false;

  function request() {
    if (!dead && !frame) frame = requestAnimationFrame(draw);
  }
  const lens = bindRefraction(canvas, request);

  const maps = projects.map((p) => {
    const tex = document.createElement("canvas");
    tex.width = 1100;
    tex.height = 740;
    const g = tex.getContext("2d")!;

    const drawOverlay = (img?: HTMLImageElement) => {
      g.clearRect(0, 0, 1100, 740);
      g.save();
      g.beginPath();
      g.roundRect(0, 0, 1100, 740, 44);
      g.clip();
      if (img) {
        g.drawImage(img, 0, 0, 1100, 740);
      } else {
        const bg = g.createLinearGradient(0, 0, 1100, 740);
        bg.addColorStop(0, "#1c1a20");
        bg.addColorStop(1, "#3a121d");
        g.fillStyle = bg;
        g.fillRect(0, 0, 1100, 740);
      }
      const shade = g.createLinearGradient(0, 420, 0, 740);
      shade.addColorStop(0, "transparent");
      shade.addColorStop(1, "#06070bf5");
      g.fillStyle = shade;
      g.fillRect(0, 420, 1100, 320);
      g.fillStyle = "white";
      g.font = "600 50px sans-serif";
      g.fillText(p.title, 52, 645);
      g.font = "24px sans-serif";
      g.fillText(p.category, 54, 690);
      g.fillStyle = "#101014";
      g.beginPath();
      g.arc(1006, 646, 50, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "white";
      g.fillRect(986, 644, 40, 4);
      g.fillRect(1004, 626, 4, 40);
      g.restore();
      request();
    };

    const src =
      p.thumbnailImageUrl ||
      p.coverImageUrl ||
      (p.artKey ? "/demos/" + p.artKey + ".jpg" : "");

    if (src) {
      const img = new Image();
      img.onload = () => drawOverlay(img);
      img.onerror = () => drawOverlay();
      img.src = src;
    } else {
      drawOverlay();
    }
    return tex;
  });

  function resize() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    card = Math.min(width * (width < 700 ? 0.77 : 0.436), height * 1.25);
    const ratio = Math.min(devicePixelRatio, 1.6);
    canvas!.width = width * ratio;
    canvas!.height = height * ratio;
    ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
    request();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  resize();

  function draw(now: number) {
    frame = 0;
    const dt = Math.min(48, Math.max(1, now - last));
    last = now;
    const diff = goal - pos;
    pos += motion ? diff * (1 - Math.exp(-dt / 89)) : diff;
    speed +=
      ((motion ? Math.tanh(diff * 3) : 0) - speed) * (1 - Math.exp(-dt / 110));
    phase += dt * 0.008;
    const h = Math.min(
      height * 0.81,
      Math.max(card * 0.674, Math.min(card * 0.86, innerHeight * 0.51)),
    );
    const density = ctx!.getTransform().a;
    const snap = (x: number) => Math.round(x * density) / density;
    ctx!.clearRect(0, 0, width, height);
    maps.forEach((tex, i) => {
      const d = count === 1 ? 0 : i - pos - count * Math.round((i - pos) / count);
      const project = (u: number) => card * 1.48 * Math.tanh(u / 1.48);
      const left = width / 2 + project(d - 0.476),
        right = width / 2 + project(d + 0.476);
      const scale = 1 / (1 + 0.27 * d * d);
      const btn = buttons[i];
      Object.assign(btn.style, {
        left: left + "px",
        width: right - left + "px",
        top: (height - h * scale) / 2 + "px",
        height: h * scale + "px",
      });
      btn.tabIndex = Math.abs(d) <= 0.5 ? 0 : -1;
      btn.hidden = right < 0 || left > width;
      if (btn.hidden) return;
      ctx!.globalAlpha = Math.max(0.28, 1 - 0.26 * Math.abs(d));
      const steps = Math.max(48, Math.ceil((right - left) / 2));
      for (let j = 0; j < steps; j++) {
        const u = d + 0.952 * (j / steps - 0.5),
          x = snap(width / 2 + project(u)),
          next = snap(width / 2 + project(u + 0.952 / steps));
        const wave = phase + u * 5.7;
        const depth = 1 / (1 + 0.27 * u * u);
        const size = h * depth * (1 + 0.094 * speed * Math.cos(wave));
        const y =
          height / 2 -
          size / 2 +
          h * (0.055 * (1 - depth) + 0.103 * speed * Math.sin(wave));
        if (
          lens.draw(
            ctx!,
            tex,
            x,
            next - x,
            y,
            size,
            (j * 1100) / steps,
            1100 / steps,
          )
        )
          continue;
        ctx!.drawImage(
          tex,
          (j * 1100) / steps,
          0,
          1100 / steps,
          740,
          x,
          y,
          next - x,
          size,
        );
      }
    });
    if (Math.abs(diff) > 0.0003 || Math.abs(speed) > 0.001) request();
  }

  let start = 0,
    base = 0,
    drag = false,
    suppress = false;
  function down(e: PointerEvent) {
    if (e.button !== 0 || count <= 1) return;
    start = e.clientX;
    base = goal;
    drag = true;
    suppress = false;
  }
  function slide(e: PointerEvent) {
    if (!drag) return;
    const dx = e.clientX - start;
    if (!suppress && Math.abs(dx) < 7) return;
    suppress = true;
    stage.setPointerCapture(e.pointerId);
    move(Math.max(0, Math.min(count - 1, base - dx / card)));
  }
  function end() {
    if (drag && suppress) move(Math.round(goal));
    drag = false;
  }
  function click(e: MouseEvent) {
    if (suppress && e.detail) {
      e.stopPropagation();
      suppress = false;
    }
  }
  function wheel(e: WheelEvent) {
    if (count > 1 && Math.abs(e.deltaX) > Math.abs(e.deltaY) && !e.ctrlKey)
      move(Math.max(0, Math.min(count - 1, goal + e.deltaX / card)));
  }
  stage.addEventListener("pointerdown", down);
  stage.addEventListener("pointermove", slide);
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);
  stage.addEventListener("click", click, true);
  stage.addEventListener("wheel", wheel, { passive: true });
  stage.classList.add("painted");
  return {
    update(n: number) {
      goal = n;
      request();
    },
    destroy() {
      dead = true;
      lens.dispose();
      observer.disconnect();
      cancelAnimationFrame(frame);
      stage.classList.remove("painted");
      stage.removeEventListener("pointerdown", down);
      stage.removeEventListener("pointermove", slide);
      stage.removeEventListener("pointerup", end);
      stage.removeEventListener("pointercancel", end);
      stage.removeEventListener("click", click, true);
      stage.removeEventListener("wheel", wheel);
    },
  };
}
