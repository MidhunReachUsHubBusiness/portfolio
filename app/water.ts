// Advect velocity and ink on a bounded grid. A pressure projection keeps the
// wake curling around itself instead of expanding into a sequence of dots.
export function water() {
  if (
    !matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    ).matches
  )
    return;
  const canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.className = "water";
  canvas.ariaHidden = "true";
  document.body.append(canvas);
  let w = 0,
    h = 0,
    scale = 0,
    u: Float32Array,
    v: Float32Array,
    d: Float32Array,
    nextU: Float32Array,
    nextV: Float32Array,
    nextD: Float32Array,
    pressure: Float32Array,
    div: Float32Array,
    rgba: ImageData;
  let x = -1,
    y = 0,
    frame = 0,
    life = 0,
    last = 0;
  function resize() {
    scale = Math.max(4, innerWidth / 260, innerHeight / 180);
    w = canvas.width = Math.ceil(innerWidth / scale);
    h = canvas.height = Math.ceil(innerHeight / scale);
    const field = () => new Float32Array(w * h);
    u = field();
    v = field();
    d = field();
    nextU = field();
    nextV = field();
    nextD = field();
    pressure = field();
    div = field();
    rgba = ctx!.createImageData(w, h);
    x = -1;
  }
  function draw(time: number) {
    const dt = Math.min(1.6, Math.max(0.35, (time - last) / 16.67));
    last = time;
    const dark = document.querySelector("main")?.dataset.theme === "dark";
    const fade = Math.pow(0.947, dt),
      drag = Math.pow(0.964, dt);
    for (let j = 1; j < h - 1; j++)
      for (let i = j * w + 1; i < (j + 1) * w - 1; i++) {
        div[i] = (u[i + 1] - u[i - 1] + v[i + w] - v[i - w]) * 0.5;
      }
    for (let k = 0; k < 5; k++)
      for (let j = 1; j < h - 1; j++)
        for (let i = j * w + 1; i < (j + 1) * w - 1; i++) {
          pressure[i] =
            (pressure[i - 1] +
              pressure[i + 1] +
              pressure[i - w] +
              pressure[i + w] -
              div[i]) *
            0.25;
        }
    for (let j = 1; j < h - 1; j++)
      for (let i = j * w + 1; i < (j + 1) * w - 1; i++) {
        u[i] -= (pressure[i + 1] - pressure[i - 1]) * 0.5;
        v[i] -= (pressure[i + w] - pressure[i - w]) * 0.5;
      }
    for (let j = 1; j < h - 1; j++)
      for (let col = 1; col < w - 1; col++) {
        const i = j * w + col,
          px = Math.max(0, Math.min(w - 1.001, col - u[i] * dt)),
          py = Math.max(0, Math.min(h - 1.001, j - v[i] * dt));
        const a = Math.floor(px),
          b = Math.floor(py),
          n = a + b * w,
          fx = px - a,
          fy = py - b;
        const l = (1 - fx) * (1 - fy),
          r = fx * (1 - fy),
          bl = (1 - fx) * fy,
          br = fx * fy;
        nextU[i] =
          drag * (l * u[n] + r * u[n + 1] + bl * u[n + w] + br * u[n + w + 1]);
        nextV[i] =
          drag * (l * v[n] + r * v[n + 1] + bl * v[n + w] + br * v[n + w + 1]);
        const ink = (nextD[i] =
          fade * (l * d[n] + r * d[n + 1] + bl * d[n + w] + br * d[n + w + 1]));
        const p = i * 4;
        rgba.data[p] = dark ? 255 : 21;
        rgba.data[p + 1] = dark ? 77 : 12;
        rgba.data[p + 2] = dark ? 96 : 20;
        rgba.data[p + 3] = Math.min(154, ink * 170);
      }
    [u, nextU] = [nextU, u];
    [v, nextV] = [nextV, v];
    [d, nextD] = [nextD, d];
    ctx!.putImageData(rgba, 0, 0);
    life -= dt;
    if (life > 0) frame = requestAnimationFrame(draw);
    else {
      frame = 0;
      x = -1;
      ctx!.clearRect(0, 0, w, h);
    }
  }
  function move(e: PointerEvent) {
    if (e.pointerType !== "mouse" || document.querySelector("dialog[open]"))
      return;
    const tx = e.clientX / scale,
      ty = e.clientY / scale;
    if (x < 0) {
      x = tx;
      y = ty;
      return;
    }
    const dx = tx - x,
      dy = ty - y,
      speed = Math.hypot(dx, dy);
    if (!speed || speed > 90) {
      x = tx;
      y = ty;
      return;
    }
    const count = Math.min(22, Math.ceil(speed / 1.4)),
      radius = 2 + Math.min(3, speed * 0.13);
    for (let k = 1; k <= count; k++) {
      const cx = x + (dx * k) / count,
        cy = y + (dy * k) / count;
      for (
        let j = Math.max(1, Math.floor(cy - 9));
        j <= Math.min(h - 2, cy + 9);
        j++
      )
        for (
          let i = Math.max(1, Math.floor(cx - 9));
          i <= Math.min(w - 2, cx + 9);
          i++
        ) {
          const ox = i - cx,
            oy = j - cy,
            weight = Math.exp(-(ox * ox + oy * oy) / (radius * radius)),
            idx = j * w + i;
          const spin = 0.11 * Math.sin((cx + cy) * 0.21);
          u[idx] +=
            weight * ((dx / (1 + speed)) * 1.15 - oy * spin - u[idx] * 0.32);
          v[idx] +=
            weight * ((dy / (1 + speed)) * 1.15 + ox * spin - v[idx] * 0.32);
          d[idx] = Math.min(1.2, d[idx] + weight * 0.38);
        }
    }
    x = tx;
    y = ty;
    life = 100;
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(draw);
    }
  }
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", move);
  return () => {
    cancelAnimationFrame(frame);
    canvas.remove();
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", move);
  };
}
