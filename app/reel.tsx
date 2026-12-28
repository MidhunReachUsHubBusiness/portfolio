import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import { projects } from "./content";
const Art = dynamic(() => import("./art"), { ssr: false });

function Artwork({
  item,
  webgl,
}: {
  item: (typeof projects)[number];
  webgl: boolean;
}) {
  return (
    <div className="mock">
      <header>
        <b>✳　{item.title}</b>
        <span>{item.kind}</span>
        <span>◉　•••</span>
      </header>
      {item.art === "analytics" && (
        <>
          <label>Monthly recurring revenue</label>
          <strong>$48,260</strong>
          <svg viewBox="0 0 400 115">
            <defs>
              <linearGradient id="chartFill" x2="0" y2="100%">
                <stop stopColor="#a6a1ff" />
                <stop offset="1" stopColor="#7771ff" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0, 1, 2, 3].map((n) => (
              <path
                key={n}
                d={`M0 ${n * 30 + 10} h400`}
                stroke="#ffffff24"
                strokeDasharray="3 4"
              />
            ))}
            <path
              d="M0 94 Q15 102 36 76 T88 81 S131 48 154 62 S185 68 211 43 S253 84 284 54 S318 25 340 39 S376 15 400 6 V115 H0"
              fill="url(#chartFill)"
              stroke="#bbbaff"
              strokeWidth="3"
            />
          </svg>
          <div className="days">Jan　 Feb　 Mar　 Apr　 May　 Jun</div>
        </>
      )}
      {item.art === "dispatch" && (
        <>
          <strong>Dispatch board</strong>
          <div className="routes">
            {["Ready", "On route", "Delivered"].map((v, i) => (
              <div key={v}>
                <b>● {v}</b>
                {[
                  "Kochi",
                  "Kollam",
                  "Kannur",
                  "Thrissur",
                  "Kottayam",
                  "Kozhikode",
                ]
                  .slice(i * 2, i * 2 + 2)
                  .map((city, k) => (
                    <div key={city}>
                      RX–{120 + i * 2 + k}
                      <b>{city} ↗</b>
                    </div>
                  ))}
              </div>
            ))}
          </div>
        </>
      )}
      {item.art === "shop" && (
        <>
          <div className="product">
            {webgl ? (
              <Art index={0} />
            ) : (
              Array.from({ length: 14 }, (_, i) => (
                <span
                  key={i}
                  style={{
                    transform: `translateY(${i * 4 - 26}%) rotate(${i * 3}deg)`,
                  }}
                />
              ))
            )}
          </div>
          <label>Collection 01</label>
          <strong>Fold</strong>
          <label>
            Cast acrylic
            <br />
            Cobalt blue
          </label>
          <b className="basket">Add to bag　＋</b>
        </>
      )}
      {item.art === "flow" && (
        <>
          <strong>Import pipeline</strong>
          <div className="pipeline">
            <svg viewBox="0 0 400 140">
              <path
                d="M60 90 C150 90 120 32 200 32 S250 90 340 90"
                fill="none"
                stroke="#aaf4c4"
                strokeWidth="2"
              />
            </svg>
            {["↑ Upload", "◇ Validate", "↗ Export"].map((v) => (
              <b key={v}>{v}</b>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
export default function Work({
  motion,
  jump,
}: {
  motion: boolean;
  jump: (top: number) => void;
}) {
  const [index, set] = useState(0),
    [webgl, ready] = useState(false);
  const root = useRef<HTMLElement>(null),
    trigger = useRef<ScrollTrigger | null>(null);
  const selected = useRef(0);
  useEffect(() => {
    if (!motion) {
      ready(false);
      return;
    }
    const observer = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || navigator.hardwareConcurrency < 4) return;
        const gl = document.createElement("canvas").getContext("webgl2");
        ready(!!gl);
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
        observer.disconnect();
      },
      { rootMargin: "500px" },
    );
    observer.observe(root.current!);
    const mm = gsap.matchMedia();
    mm.add("(min-width:900px) and (min-height:650px)", () => {
      const scene = root.current!;
      const plates = Array.from(scene.querySelectorAll<HTMLElement>(".plate"));
      const meter = scene.querySelector<HTMLElement>(".meter b")!;
      const last = projects.length - 1;
      function paint(t: number) {
        const current = Math.round(t);
        if (selected.current !== current) {
          selected.current = current;
          set(current);
        }
        meter.style.transform = `scaleX(${(1 + t) / projects.length})`;
        plates.forEach((el, i) => {
          // Future plates recede towards the horizon, then bank past the camera.
          const d = Math.max(-1, Math.min(1.5, i - t)),
            a = Math.abs(d);
          const z = d > 0 ? -620 * d : 300 * a;
          el.style.transform = `translate3d(${d * 24}%,${-d * 65}%,${z}px) rotateY(${-d * 26}deg) rotateX(${d * 19}deg) rotateZ(${d * 9}deg)`;
          el.style.opacity = String(Math.max(0, 1 - a * (d > 0 ? 0.68 : 1.25)));
          el.style.zIndex = String(10 - i);
          (el.firstElementChild as HTMLElement).style.transform =
            "translate3d(0," + (-3 + d * 8) + "%,0)";
        });
      }
      const st = ScrollTrigger.create({
        trigger: scene,
        start: "top top",
        end: "bottom bottom",
        invalidateOnRefresh: true,
        onUpdate: (s) => paint(s.progress * last),
        onRefresh: (s) => paint(s.progress * last),
      });
      trigger.current = st;
      paint(st.progress * last);
      return () => {
        trigger.current = null;
        plates.forEach((el) => {
          el.removeAttribute("style");
          el.firstElementChild?.removeAttribute("style");
        });
        meter.removeAttribute("style");
      };
    });
    return () => {
      observer.disconnect();
      mm.revert();
    };
  }, [motion]);
  function go(n: number) {
    const t = trigger.current;
    if (t) jump(t.start + ((t.end - t.start) * n) / (projects.length - 1));
    selected.current = n;
    set(n);
  }
  const p = projects[index];
  return (
    <section
      ref={root}
      id="work"
      className={motion ? "sequence" : ""}
      style={{ "--count": projects.length - 1 } as React.CSSProperties}
    >
      <div className="stickyWork">
        <div className="reelTitle">
          <small>03　──　Selected work</small>
          <h2>
            Things I’ve <i>built.</i>
          </h2>
        </div>
        <div className="stage">
          <div className="visual" aria-hidden>
            {projects.map((item, i) => (
              <div
                className="plate"
                key={item.title}
                data-current={index === i}
              >
                <div className="sculpt">
                  <Artwork item={item} webgl={webgl} />
                </div>
                <span>FIG. 0{i + 1}</span>
                <span>{item.kind}</span>
              </div>
            ))}
          </div>
          <article aria-live="polite">
            <small>
              Sample project　/　0{index + 1} of 0{projects.length}
            </small>
            <h2>{p.title}</h2>
            <p>{p.summary}</p>
            <div className="stack">{p.stack}</div>
            <details key={index}>
              <summary>Project details</summary>
              {p.detail} {p.url && <a href={p.url}>Open ↗</a>}
            </details>
          </article>
        </div>
        <div className="reelNav">
          {projects.map((item, i) => (
            <button
              key={i}
              aria-label={"Show " + item.title}
              aria-pressed={index === i}
              onClick={() => go(i)}
            >
              0{i + 1}
            </button>
          ))}
          <span
            className="meter"
            style={
              {
                "--portion": (index + 1) / projects.length,
              } as React.CSSProperties
            }
          >
            <b />
          </span>
        </div>
      </div>
    </section>
  );
}
