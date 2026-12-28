import { useBadge } from "./badge";
import { useState, useEffect, useRef } from "react";
import {
  profile as me,
  skills,
  families,
  learning,
  journey,
  milestones,
} from "./content";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
const num = (n: number) => String(n + 1).padStart(2, "0");
export function Dock() {
  const [active, set] = useState("");
  const items = [
    "About",
    "Skills",
    "Work",
    "Experience",
    "Achievements",
    "Contact",
  ];
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll("main>section"));
    function sync() {
      const near = sections
        .filter((s) => s.getBoundingClientRect().top <= innerHeight * 0.4)
        .pop();
      set(
        scrollY + innerHeight >= document.documentElement.scrollHeight - 2
          ? "contact"
          : (near?.id ?? ""),
      );
    }
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);
  if (!active) return null;
  return (
    <aside className="dock" aria-label="Section navigation">
      {items.map((t) => {
        const id = t === "Experience" ? "journey" : t.toLowerCase();
        return (
          <a
            key={t}
            href={"#" + id}
            aria-current={
              active === id || (active === "learning" && id === "journey")
                ? "location"
                : undefined
            }
          >
            {t}
          </a>
        );
      })}
    </aside>
  );
}
function Links({ all = false }) {
  return (
    <div className="outlets">
      {Object.entries(me.links)
        .slice(0, all ? 4 : 3)
        .map(([label, url], i) =>
          url ? (
            <a href={url} key={label}>
              {label} {i ? "↗" : "↓"}
            </a>
          ) : (
            <span
              key={label}
              title="Link pending"
              aria-label={label + " pending"}
            >
              {label} <sup>soon</sup>
            </span>
          ),
        )}
    </div>
  );
}
export function About({ motion }: { motion: boolean }) {
  const { rig, dragged } = useBadge(motion);
  const [flip, set] = useState(false);
  return (
    <section id="about">
      <div className="intro">
        <small>01　──　About</small>
        <h2>
          Hi, I’m <i>Midhun.</i>
        </h2>
        <p>{me.intro}</p>
        <p>{me.focus}</p>
        <Links />
      </div>
      <div className="lanyard" ref={rig}>
        <div className="strap" aria-hidden>
          M · M
        </div>
        <button
          className="badge"
          aria-label="Flip developer ID"
          aria-pressed={flip}
          onClick={(e) => {
            if (!e.detail || !dragged.current) set(!flip);
            dragged.current = false;
          }}
        >
          <span className="face" aria-hidden={flip}>
            <span className="idHead">
              <b>MM</b>
              <span>
                Developer ID
                <br />
                <em>Portfolio · 02</em>
              </span>
            </span>
            {me.photo ? <img src={me.photo} alt="" /> : <strong>MM</strong>}
            <b>{me.name}</b>
            <span>{me.role}</span>
            <span className="meta">
              {[
                ["ID No.", "MM–001"],
                ["Area", "Web"],
                ["Edition", "02"],
              ].map(([k, v]) => (
                <span key={k}>
                  <small>{k}</small>
                  {v}
                </span>
              ))}
            </span>
            <span className="barcode">
              <em />↻
            </span>
          </span>
          <span className="face reverse" aria-hidden={!flip}>
            <b>My toolkit</b>
            {me.facts.map(([k, v], i) => (
              <span key={k}>
                <em>{num(i)}</em>
                <span>
                  {v}
                  <small>{k}</small>
                </span>
              </span>
            ))}
            <i>Midhun</i>↻
          </span>
        </button>
      </div>
      <div className="facts">
        <small>Quick facts</small>
        {me.facts.map(([k, v]) => (
          <div key={k}>
            {k}
            <b>{v}</b>
          </div>
        ))}
        <i>“{me.quote}”</i>
      </div>
    </section>
  );
}
export function Table() {
  const [filter, F] = useState(-1),
    [picked, P] = useState<number | null>(null),
    [over, H] = useState<number | null>(null);
  const active = over ?? picked,
    s = active === null ? null : skills[active];
  return (
    <section id="skills">
      <small>02　──　Skills</small>
      <h2>
        The periodic table <i>of my stack.</i>
      </h2>
      <p>
        32 tools and concepts in six families. Hover or tap an element
        <br className="wide" /> to inspect it, or choose a family to highlight
        it.
      </p>
      <div className="filters">
        {["All", ...families].map((c, i) => (
          <button
            className={"family f" + (i - 1)}
            key={c}
            aria-pressed={filter === i - 1}
            onClick={() => {
              F(filter === i - 1 ? -1 : i - 1);
              P(null);
              H(null);
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="matrix">
        <div
          className="elements"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              P(null);
              H(null);
              return;
            }
            const shift: Record<string, number> = {
              ArrowLeft: -1,
              ArrowRight: 1,
              ArrowUp: -8,
              ArrowDown: 8,
            };
            const step = shift[e.key];
            if (!step) return;
            const cells = Array.from(
              e.currentTarget.querySelectorAll("button"),
            );
            let n = cells.indexOf(e.target as HTMLButtonElement) + step;
            e.preventDefault();
            while (cells[n]?.disabled) n += step;
            cells[n]?.focus();
          }}
        >
          {skills.map(([symbol, name, f], i) => (
            <button
              style={{
                gridColumn: (i % 8) + 1,
                gridRow: Math.floor(i / 8) + 1,
              }}
              className={"f" + f}
              key={name}
              aria-label={name}
              aria-controls="skill-info"
              aria-pressed={picked === i}
              disabled={filter !== -1 && filter !== f}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse" && !e.currentTarget.disabled)
                  H(i);
              }}
              onPointerLeave={(e) => {
                if (!e.currentTarget.matches(":focus-visible")) H(null);
              }}
              onFocus={() => H(i)}
              onBlur={() => H(null)}
              onClick={() => {
                H(null);
                P(picked === i ? null : i);
              }}
            >
              <sup>{num(i)}</sup>
              <b>{symbol}</b>
              <span>{name}</span>
            </button>
          ))}
        </div>
        <article
          aria-live="polite"
          aria-atomic="true"
          id="skill-info"
          className="inspector"
        >
          {s ? (
            <div key={s[1]}>
              <div className={"mark f" + s[2]}>
                <svg viewBox="0 0 100 100" aria-hidden>
                  {
                    [
                      <rect
                        key="core"
                        x="5"
                        y="5"
                        width="90"
                        height="90"
                        rx="12"
                        fill="#224cce"
                      />,
                      <g
                        key="interface"
                        fill="none"
                        stroke="#3e76dc"
                        strokeWidth="4"
                      >
                        {[0, 60, 120].map((n) => (
                          <ellipse
                            key={n}
                            transform={`rotate(${n} 50 50)`}
                            cx="50"
                            cy="50"
                            rx="48"
                            ry="24"
                          />
                        ))}
                        <circle
                          cx="50"
                          cy="50"
                          r="30"
                          fill="#163481"
                          stroke="none"
                        />
                      </g>,
                      <g key="render">
                        {[24, 12, 0].map((n) => (
                          <path
                            key={n}
                            transform={`translate(0 ${n})`}
                            fill={n ? "#839be7" : "#233d90"}
                            stroke="white"
                            d="M50 0 100 38 50 76 0 38Z"
                          />
                        ))}
                      </g>,
                      <g key="motion" fill="#2345ac">
                        {[0, 45, 90, 135].map((n) => (
                          <rect
                            key={n}
                            transform={`rotate(${n} 50 50)`}
                            x="36"
                            y="1"
                            width="28"
                            height="98"
                            rx="9"
                          />
                        ))}
                        <circle cx="50" cy="50" r="34" />
                      </g>,
                      <g key="three">
                        <path
                          fill="#223a94"
                          d="M50 1 94 26V74L50 99 6 74V26Z"
                        />
                        <path fill="#5074e7" d="M50 1 94 26 50 52 6 74V26Z" />
                        <path fill="#3657d2" d="M50 52 94 74 50 99 6 74Z" />
                      </g>,
                      <path key="ship" fill="#162650" d="M50 0 100 90H0Z" />,
                    ][s[2]]
                  }
                </svg>
                <b>{s[0]}</b>
              </div>
              <h3>{s[1]}</h3>
              <small>
                {families[s[2]]} {active === picked ? " · Pinned" : ""}
              </small>
              <p>{s[3]}</p>
            </div>
          ) : (
            <div>
              <b>↖</b>
              <p>Choose an element to see its details</p>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
export function Learning() {
  const [selected, set] = useState(0);
  return (
    <section id="learning">
      <div>
        <small>04　──　Learning</small>
        <h2>
          Always
          <br />
          <i>learning.</i>
        </h2>
        <p>
          Eight topics behind the build.
          <br />
          Certifications pending confirmation.
        </p>
      </div>
      <div>
        {learning.map(([t, v], i) => (
          <button
            key={t}
            aria-pressed={i === selected}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") set(i);
            }}
            onFocus={() => set(i)}
            onClick={() => set(i)}
          >
            <span>{num(i)}</span>
            <span>
              {t}
              <em>{v}</em>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
export function Journey() {
  return (
    <section id="journey">
      <small>05　──　Experience</small>
      <h2>
        Education &amp; <i>experience.</i>
      </h2>
      <div className="spine">
        {journey.map(([year, kind, title, body, a, b], i) => (
          <div className="event" key={title}>
            <article>
              <small>{kind}</small>
              <h3>{title}</h3>
              <p>{body}</p>
              {a ? (
                <div>
                  <span>{a}</span>
                  <span>{b}</span>
                </div>
              ) : (
                <a className="pill blue" href="#contact">
                  Get in touch ↗
                </a>
              )}
            </article>
            <strong>{year}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
export function Highlights({ motion }: { motion: boolean }) {
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = rail.current!;
    const mm = gsap.matchMedia();
    if (motion)
      mm.add("(min-width: 900px) and (min-height: 600px)", () => {
        const slide = gsap.to(el, {
          scrollLeft: () => el.scrollWidth - el.clientWidth,
          ease: "none",
          scrollTrigger: {
            trigger: "#achievements",
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        return () => {
          slide.scrollTrigger?.kill();
          slide.kill();
        };
      });
    return () => mm.revert();
  }, [motion]);
  return (
    <section id="achievements" className={motion ? "auto" : ""}>
      <div>
        <small>06　──　Achievements</small>
        <h2>
          Portfolio <i>milestones.</i>
        </h2>
        <div
          ref={rail}
          className="rail"
          tabIndex={0}
          aria-label="Portfolio milestones"
        >
          {milestones.map(([icon, title, category, info, quantity], i) => (
            <article key={title}>
              <em>{icon}</em>
              <small>{num(i)} / 06</small>
              <b>{title}</b>
              <small>{category}</small>
              <p>{info}</p>
              <strong>{quantity}</strong>
            </article>
          ))}
          <i>and counting…</i>
        </div>
      </div>
    </section>
  );
}
export function Contact() {
  return (
    <section id="contact">
      <small>07　──　Contact</small>
      <h2>
        Let’s build
        <br />
        <span>something together.</span>
      </h2>
      <Links all />
      <footer>
        {me.name}
        <a href="#top">Back to top ↑</a>
      </footer>
    </section>
  );
}
