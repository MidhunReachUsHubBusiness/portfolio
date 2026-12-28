// A damped wave equation on a low-resolution surface. Draw only while ripples remain.
export function water() {
  if (
    !matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    ).matches
  )
    return;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.className = "water";
  canvas.ariaHidden = "true";
  document.body.append(canvas);
  let w = 0,
    h = 0,
    a: Float32Array,
    b: Float32Array,
    pixels: ImageData,
    frame = 0,
    life = 0,
    x = -1,
    y = -1;
  function size() {
    w = canvas.width = Math.ceil(innerWidth / 5);
    h = canvas.height = Math.ceil(innerHeight / 5);
    a = new Float32Array(w * h);
    b = new Float32Array(w * h);
    pixels = ctx!.createImageData(w, h);
    x = -1;
  }
  function draw() {
    const data = pixels.data;
    for (let j = 1; j < h - 1; j++)
      for (let i = j * w + 1; i < (j + 1) * w - 1; i++) {
        b[i] =
          ((a[i - 1] + a[i + 1] + a[i - w] + a[i + w]) * 0.5 - b[i]) * 0.954;
        const slope = a[i + 1] - a[i - 1] + a[i + w] - a[i - w];
        data[i * 4] = slope > 0 ? 38 : 255;
        data[i * 4 + 1] = slope > 0 ? 83 : 255;
        data[i * 4 + 2] = 241;
        data[i * 4 + 3] = Math.min(44, Math.abs(slope) * 13);
      }
    [a, b] = [b, a];
    ctx!.putImageData(pixels, 0, 0);
    if (--life > 0) frame = requestAnimationFrame(draw);
    else {
      frame = 0;
      ctx!.clearRect(0, 0, w, h);
      x = -1;
    }
  }
  function move(e: PointerEvent) {
    if (e.pointerType !== "mouse") return;
    const u = Math.round(e.clientX / 5),
      v = Math.round(e.clientY / 5);
    const steps = x < 0 ? 1 : Math.min(18, Math.ceil(Math.hypot(u - x, v - y)));
    for (let t = 1; t <= steps; t++) {
      const p = Math.round(x + ((u - x) * t) / steps),
        q = Math.round(y + ((v - y) * t) / steps);
      if (p > 2 && q > 2 && p < w - 3 && q < h - 3)
        for (let i = -2; i <= 2; i++)
          for (let j = -2; j <= 2; j++)
            a[(q + j) * w + p + i] = 5 * Math.exp(-(i * i + j * j) / 3);
    }
    x = u;
    y = v;
    life = 75;
    if (!frame) frame = requestAnimationFrame(draw);
  }
  size();
  window.addEventListener("resize", size);
  window.addEventListener("pointermove", move);
  return () => {
    cancelAnimationFrame(frame);
    canvas.remove();
    window.removeEventListener("resize", size);
    window.removeEventListener("pointermove", move);
  };
}
