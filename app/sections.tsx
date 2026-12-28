import { EmberIcon, type Mood } from "./ember";
import dynamic from "next/dynamic";
import { useBadge } from "./badge";
import { useState, useEffect, useRef } from "react";
import type {
  AboutData,
  ContactSettingsData,
  PublicAchievementItem,
  PublicEducationItem,
  PublicExperienceItem,
  PublicLearningItem,
  PublicSkillCategoryItem,
  PublicSkillItem,
  SectionHeadersData,
  SiteSettingsData,
  SocialLinkItem,
} from "@portfolio/cms";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const num = (n: number) => String(n + 1).padStart(2, "0");

export function Dock({
  active,
  siteSettings,
}: {
  active: string;
  siteSettings: SiteSettingsData;
}) {
  if (!active) return null;
  const dockSections = [...siteSettings.sections]
    .filter((s) => s.isVisible && s.showInDock)
    .sort((a, b) => a.order - b.order);

  const customDock = [...siteSettings.customNavLinks]
    .filter(
      (l) => l.isVisible && (l.placement === "dock" || l.placement === "both"),
    )
    .sort((a, b) => a.order - b.order);

  return (
    <aside className="dock" aria-label="Section navigation">
      {dockSections.map((sec) => {
        const id = sec.key === "projects" ? "work" : sec.key;
        const href = sec.key === "projects" ? "/projects" : "/" + sec.key;
        return (
          <a
            key={sec.key}
            href={href}
            aria-current={
              active === id || (active === "learning" && id === "journey")
                ? "location"
                : undefined
            }
          >
            {sec.dockLabel}
          </a>
        );
      })}
      {customDock.map((link) => (
        <a
          key={link.id}
          href={link.url}
          target={link.openInNewTab ? "_blank" : undefined}
          rel={link.openInNewTab ? "noopener noreferrer" : undefined}
        >
          {link.label}
        </a>
      ))}
    </aside>
  );
}

function Links({
  links,
  all = false,
}: {
  links: SocialLinkItem[];
  all?: boolean;
}) {
  const visible = [...links]
    .filter((l) => l.isVisible && (all ? l.showInContact : l.showInAbout))
    .sort((a, b) => a.displayOrder - b.displayOrder);

  if (visible.length === 0) return null;

  return (
    <div className="outlets">
      {visible.map((link) =>
        !link.comingSoon && link.url ? (
          <a
            href={link.url}
            key={link.id}
            target={link.openInNewTab ? "_blank" : undefined}
            rel={link.openInNewTab ? "noopener noreferrer" : undefined}
          >
            {link.label} {link.kind === "resume" ? "↓" : "↗"}
          </a>
        ) : (
          <span
            key={link.id}
            title="Link pending"
            aria-label={link.label + " pending"}
          >
            {link.label} <sup>soon</sup>
          </span>
        ),
      )}
    </div>
  );
}

export function About({
  motion,
  about,
  socialLinks,
}: {
  motion: boolean;
  about: AboutData;
  socialLinks: SocialLinkItem[];
}) {
  const { rig, dragged } = useBadge(motion);
  const [flip, set] = useState(false);

  const visibleParagraphs = about.content.paragraphs.filter((p) => p.isVisible);
  const visibleFacts = [...about.quickFacts]
    .filter((f) => f.isVisible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const resolvedCardPhoto = about.idCard.useProfilePhoto
    ? about.idCard.profilePhotoUrl ||
      about.personal.profileImageUrl ||
      about.idCard.avatarImageUrl ||
      about.personal.avatarUrl
    : "";

  const frontMeta: Array<[string, string]> = [
    ["ID No.", about.idCard.developerIdNumber],
    ["Area", about.idCard.areaOfExpertise],
    ["Edition", about.idCard.editionNumber],
    ...about.idCard.frontExtraMeta.map(
      (m) => [m.label, m.value] as [string, string],
    ),
  ];

  const backItems = about.idCard.backUseQuickFacts
    ? visibleFacts.map((f) => ({ id: f.id, label: f.label, value: f.value }))
    : about.idCard.backItems;

  return (
    <section id="about">
      <div className="intro">
        <small>
          {about.content.sectionNumber}　──　{about.content.sectionLabel}
        </small>
        <h2>
          {about.content.greetingText} <i>{about.content.highlightedName}</i>
        </h2>
        {visibleParagraphs.map((para) => (
          <p key={para.id}>
            {para.isHighlighted ? <strong>{para.text}</strong> : para.text}
          </p>
        ))}
        {about.content.highlightedText && (
          <p>
            <strong>{about.content.highlightedText}</strong>
          </p>
        )}
        {about.content.closingStatement && (
          <p>{about.content.closingStatement}</p>
        )}
        <Links links={socialLinks} />
      </div>

      <div className="lanyard" ref={rig}>
        <div className="strap" aria-hidden>
          {about.idCard.lanyardText}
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
              {about.idCard.headerLogoUrl ? (
                <img
                  src={about.idCard.headerLogoUrl}
                  alt=""
                  className="idLogo"
                />
              ) : (
                <b>{about.idCard.headerInitials}</b>
              )}
              <span>
                {about.idCard.cardTitle}
                <br />
                <em>{about.idCard.cardSubtitle}</em>
              </span>
            </span>
            {resolvedCardPhoto ? (
              <img src={resolvedCardPhoto} alt={about.idCard.fullName} />
            ) : (
              <strong>{about.idCard.initialsFallback}</strong>
            )}
            <b>{about.idCard.fullName}</b>
            <span>{about.idCard.professionalDesignation}</span>
            <span className="meta">
              {frontMeta.slice(0, 4).map(([k, v]) => (
                <span key={k}>
                  <small>{k}</small>
                  {v}
                </span>
              ))}
            </span>
            <span className="barcode">
              {about.idCard.showBarcode ? (
                <em aria-label={about.idCard.barcodeValue} />
              ) : (
                <span />
              )}
              ↻
            </span>
          </span>
          <span className="face reverse" aria-hidden={!flip}>
            <b>{about.idCard.backTitle}</b>
            {backItems.map((item, i) => (
              <span key={item.id}>
                <em>{num(i)}</em>
                <span>
                  {item.value}
                  <small>{item.label}</small>
                </span>
              </span>
            ))}
            {about.idCard.backExtraText && (
              <small>{about.idCard.backExtraText}</small>
            )}
            <i>{about.idCard.backSignature}</i>↻
          </span>
        </button>
      </div>

      <div className="facts">
        <small>{about.quickFactsHeading}</small>
        {visibleFacts.map((fact) => (
          <div key={fact.id}>
            {fact.label}
            <b>{fact.value}</b>
          </div>
        ))}
        {about.content.personalQuote && <i>“{about.content.personalQuote}”</i>}
      </div>
    </section>
  );
}

export function Table({
  skills,
  categories,
  headers,
}: {
  skills: PublicSkillItem[];
  categories: PublicSkillCategoryItem[];
  headers: SectionHeadersData;
}) {
  const [filter, F] = useState(-1);
  const [picked, P] = useState<number | null>(null);
  const [over, H] = useState<number | null>(null);

  const visibleCats = [...categories]
    .filter((c) => c.isVisible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const catIndexMap = new Map<string, number>();
  visibleCats.forEach((c, idx) => catIndexMap.set(c.slug, idx));

  const visibleSkills = skills.filter((s) => s.isVisible);
  const active = over ?? picked;
  const s =
    active !== null && active >= 0 && active < visibleSkills.length
      ? visibleSkills[active]
      : null;
  const activeCatIndex = s ? (catIndexMap.get(s.categorySlug) ?? 0) : 0;
  const activeCat = s
    ? visibleCats[activeCatIndex]
    : undefined;

  return (
    <section id="skills">
      <small>{headers.skillsEyebrow}</small>
      <h2>
        {headers.skillsHeadingPrefix} <i>{headers.skillsHeadingHighlight}</i>
      </h2>
      <p>
        {headers.skillsSubtitleLine1}
        <br className="wide" /> {headers.skillsSubtitleLine2}
      </p>
      <noscript>
        {visibleSkills.map((sk) => (
          <p key={sk.id}>
            <b>{sk.name}</b> {sk.description}
          </p>
        ))}
      </noscript>
      <div className="filters">
        <button
          className="family f-1"
          aria-pressed={filter === -1}
          onClick={() => {
            F(-1);
            P(null);
            H(null);
          }}
        >
          {headers.skillsAllFilterLabel || "All"}
        </button>
        {visibleCats.map((c, i) => (
          <button
            className={"family f" + (c.badgeShapeIndex ?? i % 6)}
            style={
              {
                "--c": c.colorHex,
                "--fg": c.textColorHex,
              } as React.CSSProperties
            }
            key={c.id}
            aria-pressed={filter === i}
            onClick={() => {
              F(filter === i ? -1 : i);
              P(null);
              H(null);
            }}
          >
            {c.name}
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
            const dirMap: Record<string, [number, number]> = {
              ArrowLeft: [0, -1],
              ArrowRight: [0, 1],
              ArrowUp: [-1, 0],
              ArrowDown: [1, 0],
            };
            const dir = dirMap[e.key];
            if (!dir) return;
            const currentBtn = e.target as HTMLButtonElement;
            const curRow = Number(currentBtn.dataset.row || 0);
            const curCol = Number(currentBtn.dataset.col || 0);
            if (!curRow || !curCol) return;
            e.preventDefault();

            const cells = Array.from(
              e.currentTarget.querySelectorAll<HTMLButtonElement>("button"),
            ).filter((b) => !b.disabled);

            const [dr, dc] = dir;
            let best: HTMLButtonElement | undefined;
            let bestDist = Infinity;
            for (const btn of cells) {
              const r = Number(btn.dataset.row || 0);
              const c = Number(btn.dataset.col || 0);
              if (dr !== 0) {
                if (Math.sign(r - curRow) !== dr) continue;
                const dist = Math.abs(r - curRow) * 100 + Math.abs(c - curCol);
                if (dist < bestDist) {
                  bestDist = dist;
                  best = btn;
                }
              } else {
                if (r === curRow && Math.sign(c - curCol) === dc) {
                  const dist = Math.abs(c - curCol);
                  if (dist < bestDist) {
                    bestDist = dist;
                    best = btn;
                  }
                }
              }
            }
            if (!best && dc !== 0) {
              // Wrap sequentially along linear order when moving horizontally
              const idx = cells.indexOf(currentBtn);
              best = cells[idx + dc];
            }
            best?.focus();
          }}
        >
          {visibleSkills.map((sk, i) => {
            const famIdx = catIndexMap.get(sk.categorySlug) ?? 0;
            const cat = visibleCats[famIdx];
            const shapeIdx = cat?.badgeShapeIndex ?? famIdx % 6;
            return (
              <button
                style={
                  {
                    gridColumn: sk.gridColumn,
                    gridRow: sk.gridRow,
                    "--c": cat?.colorHex,
                    "--fg": cat?.textColorHex,
                  } as React.CSSProperties
                }
                data-row={sk.gridRow}
                data-col={sk.gridColumn}
                className={"f" + shapeIdx}
                key={sk.id}
                aria-label={sk.name}
                aria-controls="skill-info"
                aria-pressed={picked === i}
                disabled={filter !== -1 && filter !== famIdx}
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
                <sup>{String(sk.skillNumber ?? i + 1).padStart(2, "0")}</sup>
                <b>{sk.symbol}</b>
                <span>{sk.name}</span>
              </button>
            );
          })}
        </div>
        <article
          aria-live="polite"
          aria-atomic="true"
          id="skill-info"
          className="inspector"
        >
          {s ? (
            <div key={s.id}>
              <div className={"mark f" + (activeCat?.badgeShapeIndex ?? activeCatIndex % 6)}>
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
                    ][(activeCat?.badgeShapeIndex ?? activeCatIndex % 6) % 6]
                  }
                </svg>
                <b>{s.symbol}</b>
              </div>
              <h3>{s.name}</h3>
              <small>
                {activeCat?.name || s.categorySlug}{" "}
                {active === picked ? " · Pinned" : ""}
              </small>
              <p>{s.description}</p>
              {s.technologyDetails && <p>{s.technologyDetails}</p>}
              {(s.experienceLevel || s.yearsOfExperience) && (
                <small style={{ display: "block", marginTop: 8 }}>
                  {[s.experienceLevel, s.yearsOfExperience]
                    .filter(Boolean)
                    .join(" · ")}
                </small>
              )}
              {s.docsUrl && (
                <p style={{ marginTop: 8 }}>
                  <a
                    href={s.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Official docs ↗
                  </a>
                </p>
              )}
            </div>
          ) : (
            <div>
              <b>↖</b>
              <p>
                {headers.skillsEmptyInspectorText ||
                  "Choose an element to see its details"}
              </p>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}

export function Learning({
  items,
  headers,
}: {
  items: PublicLearningItem[];
  headers: SectionHeadersData;
}) {
  const [selected, set] = useState(0);
  const visible = items.filter((l) => l.isVisible);
  const safeSelected = visible.length > 0 ? Math.min(selected, visible.length - 1) : 0;

  return (
    <section id="learning">
      <div>
        <small>{headers.learningEyebrow}</small>
        <h2>
          {headers.learningHeadingLine1}
          <br />
          <i>{headers.learningHeadingHighlight}</i>
        </h2>
        <p>
          {headers.learningSubtitleLine1}
          <br />
          {headers.learningSubtitleLine2}
        </p>
      </div>
      <div>
        {visible.map((item, i) => (
          <button
            key={item.id}
            aria-pressed={i === safeSelected}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") set(i);
            }}
            onFocus={() => set(i)}
            onClick={() => set(i)}
          >
            <span>{num(i)}</span>
            <span>
              {item.title}
              <em>
                {item.technology}
                {item.courseName ? ` · ${item.courseName}` : ""}
                {item.platform ? ` (${item.platform})` : ""}
              </em>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function Journey({
  experiences,
  education,
  headers,
}: {
  experiences: PublicExperienceItem[];
  education: PublicEducationItem[];
  headers: SectionHeadersData;
}) {
  type TimelineEntry = {
    id: string;
    year: string;
    kind: string;
    title: string;
    body: string;
    tags: string[];
    order: number;
    isCta?: boolean;
    ctaLabel?: string;
    ctaUrl?: string;
  };

  const merged: TimelineEntry[] = [
    ...education
      .filter((e) => e.isVisible)
      .map((edu) => ({
        id: "edu-" + edu.id,
        year: edu.yearLabel || edu.endDate || edu.startDate || "YYYY",
        kind: "Education",
        title: edu.degree,
        body: edu.description || edu.qualification,
        tags: [
          edu.institutionName,
          edu.fieldOfStudy,
          edu.grade,
        ].filter(Boolean),
        order: edu.displayOrder,
      })),
    ...experiences
      .filter((ex) => ex.isVisible)
      .map((exp) => ({
        id: "exp-" + exp.id,
        year:
          exp.yearLabel ||
          (exp.isCurrent ? "Present" : exp.endDate || exp.startDate || "YYYY"),
        kind: "Experience",
        title: exp.position,
        body: exp.shortDescription || exp.detailedDescription,
        tags:
          exp.technologies.length > 0
            ? exp.technologies
            : [exp.companyName, exp.location].filter(Boolean),
        order: exp.displayOrder,
      })),
  ].sort((a, b) => a.order - b.order);

  if (headers.journeyCtaVisible) {
    merged.push({
      id: "journey-cta",
      year: headers.journeyCtaYear || "Next",
      kind: headers.journeyCtaKind || "Contact",
      title: headers.journeyCtaTitle || "Your team",
      body: headers.journeyCtaBody || "Have something in mind?",
      tags: [],
      order: 99999,
      isCta: true,
      ctaLabel: headers.journeyCtaButtonLabel || "Get in touch ↗",
      ctaUrl: headers.journeyCtaButtonUrl || "/contact",
    });
  }

  return (
    <section id="journey">
      <small>{headers.journeyEyebrow}</small>
      <h2>
        {headers.journeyHeadingPrefix}{" "}
        <i>{headers.journeyHeadingHighlight}</i>
      </h2>
      <div className="spine">
        {merged.map((entry) => (
          <div className="event" key={entry.id}>
            <article>
              <small>{entry.kind}</small>
              <h3>{entry.title}</h3>
              <p>{entry.body}</p>
              {entry.isCta ? (
                <a
                  className="pill blue"
                  href={entry.ctaUrl || "/contact"}
                >
                  {entry.ctaLabel || "Get in touch ↗"}
                </a>
              ) : (
                <div>
                  {entry.tags.map((tag, idx) => (
                    <span key={tag + idx}>{tag}</span>
                  ))}
                </div>
              )}
            </article>
            <strong>{entry.year}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Highlights({
  motion,
  achievements,
  headers,
}: {
  motion: boolean;
  achievements: PublicAchievementItem[];
  headers: SectionHeadersData;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const visible = achievements.filter((a) => a.isVisible);

  useEffect(() => {
    const el = rail.current;
    if (!el || visible.length <= 1) return;
    const mm = gsap.matchMedia();
    if (motion)
      mm.add("(min-width: 900px) and (min-height: 600px)", () => {
        const panels = Array.from(el.querySelectorAll("article"));
        if (panels.length <= 1) return;
        function paint(progress: number) {
          const n = progress * (panels.length - 1);
          el?.parentElement?.style.setProperty(
            "--peek",
            String(Math.sin(progress * Math.PI * 2)),
          );
          panels.forEach((panel, i) => {
            const d = i - n,
              depth = Math.min(2, Math.abs(d)),
              arc = Math.sin(Math.max(-1.5, Math.min(1.5, d)));
            panel.style.transform = `translate3d(${arc * 13}%,${arc * 92}%,${-depth * 390}px) rotateX(${arc * 39}deg) rotateY(${-9 - arc * 19}deg) rotateZ(${arc * 6}deg)`;
            panel.style.opacity = String(Math.max(0, 1 - depth * 0.62));
            panel.style.zIndex = String(Math.round(100 - depth * 40));
            panel.style.setProperty("--travel", String(arc));
          });
        }
        const st = ScrollTrigger.create({
          trigger: "#achievements",
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => paint(self.progress),
          onRefresh: (self) => paint(self.progress),
        });
        paint(st.progress);
        return () => {
          st.kill();
          panels.forEach((panel) => panel.removeAttribute("style"));
        };
      });
    return () => mm.revert();
  }, [motion, visible.length]);

  const totalPad = String(visible.length).padStart(2, "0");

  return (
    <section id="achievements" className={motion && visible.length > 1 ? "auto" : ""}>
      <div>
        <small>{headers.achievementsEyebrow}</small>
        <h2>
          {headers.achievementsHeadingPrefix}{" "}
          <i>{headers.achievementsHeadingHighlight}</i>
          <span className="peek" aria-hidden>
            <EmberIcon mood="name" />
          </span>
        </h2>
        <div
          ref={rail}
          className="rail"
          tabIndex={0}
          aria-label="Milestones"
          onKeyDown={(e) => {
            if (
              !motion ||
              visible.length <= 1 ||
              !["ArrowDown", "ArrowUp"].includes(e.key) ||
              !matchMedia("(min-width:900px) and (min-height:600px)").matches
            )
              return;
            e.preventDefault();
            const section = e.currentTarget.closest("section")!;
            window.scrollBy(
              0,
              ((section.offsetHeight - innerHeight) / (visible.length - 1)) *
                (e.key === "ArrowDown" ? 1 : -1),
            );
          }}
        >
          {visible.map((item, i) => (
            <article key={item.id}>
              <span className="relief" aria-hidden="true">
                {Array.from({ length: 8 }, (_, j) => (
                  <span
                    key={j}
                    style={{ "--slice": j } as React.CSSProperties}
                  />
                ))}
              </span>
              <em>{item.icon || "★"}</em>
              <small>
                {num(i)} / {totalPad}
              </small>
              <b>{item.title}</b>
              <small>{item.shortTitle || item.category}</small>
              <p>{item.description}</p>
              <strong>
                {item.numericalValue}
                {item.numericalSuffix}
              </strong>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const Sculpture = dynamic(() => import("./art"), { ssr: false });

export function Contact({
  motion,
  contact,
  socialLinks,
  footerText,
  copyrightText,
  backToTopLabel,
}: {
  motion: boolean;
  contact: ContactSettingsData;
  socialLinks: SocialLinkItem[];
  footerText: string;
  copyrightText: string;
  backToTopLabel: string;
}) {
  const [status, report] = useState("");
  const [ready, enable] = useState(false);
  const object = useRef<HTMLDivElement>(null);
  const [visible, see] = useState(false);
  const [mood, react] = useState<Mood>("idle");
  const [beat, pulse] = useState(0);
  const [invalid, warn] = useState(-1);

  const fields = ["name", "email", "subject", "message"] as const;
  const fieldDefs = [
    {
      label: contact.nameLabel,
      placeholder: contact.namePlaceholder,
      error: contact.nameError,
    },
    {
      label: contact.emailLabel,
      placeholder: contact.emailPlaceholder,
      error: contact.emailError,
    },
    {
      label: contact.subjectLabel,
      placeholder: contact.subjectPlaceholder,
      error: contact.subjectError,
    },
    {
      label: contact.messageLabel,
      placeholder: contact.messagePlaceholder,
      error: contact.messageError,
    },
  ];

  function engage(i: number) {
    warn(-1);
    report("");
    react(fields[i]);
    pulse((n) => n + 1);
  }

  function check(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const controls = Array.from(
      event.currentTarget.querySelectorAll<
        HTMLInputElement | HTMLTextAreaElement
      >("input,textarea"),
    );
    const i = controls.findIndex(
      (el) => !el.value.trim() || !el.validity.valid,
    );
    if (i >= 0) controls[i].focus();
    warn(i);
    report(
      i < 0 ? contact.completionMessage : fieldDefs[i].error,
    );
    react(i < 0 ? "happy" : i === 0 ? "sad" : i === 1 ? "angry" : "puzzled");
    pulse((n) => n + 1);
  }

  function tilt(e: React.PointerEvent<HTMLDivElement>) {
    if (!motion) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.transform = `rotateX(${(0.5 - (e.clientY - r.y) / r.height) * 36}deg) rotateY(${((e.clientX - r.x) / r.width - 0.5) * 48}deg)`;
  }

  useEffect(() => {
    const node = object.current!;
    let checked = false;
    const observer = new IntersectionObserver(([entry]) => {
      see(entry.isIntersecting);
      if (!entry.isIntersecting || checked) return;
      checked = true;
      const gl = document.createElement("canvas").getContext("webgl2");
      enable(!!gl);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!motion) return;
    const form = document.querySelector("#contact form");
    if (!form) return;
    const tween = gsap.fromTo(
      form,
      { y: 32, opacity: 0.12, rotationX: -8 },
      {
        y: 0,
        opacity: 1,
        rotationX: 0,
        duration: 0.65,
        ease: "power3.out",
        clearProps: "opacity,transform",
        scrollTrigger: { trigger: form, start: "top 96%", once: true },
      },
    );
    const reveal = () => tween.progress(1);
    form.addEventListener("focusin", reveal);
    return () => {
      form.removeEventListener("focusin", reveal);
      tween.scrollTrigger?.kill();
      tween.revert();
    };
  }, [motion]);

  return (
    <section id="contact">
      <small>
        {contact.sectionNumber}　──　{contact.sectionLabel}
      </small>
      <div className="contactLayout">
        <div>
          <h2>
            {contact.sectionTitle}
            <br />
            <i>{contact.highlightedTitle}</i>
          </h2>
          {contact.supportingDescription && (
            <p>{contact.supportingDescription}</p>
          )}
          <div
            className="object"
            data-mood={mood}
            aria-hidden
            ref={object}
            onPointerDown={tilt}
            onPointerMove={tilt}
            onPointerLeave={(e) => {
              if (e.pointerType !== "touch")
                e.currentTarget.style.transform = "";
            }}
          >
            <EmberIcon mood={mood} />
            {ready && (
              <Sculpture mood={mood} beat={beat} motion={motion && visible} />
            )}
          </div>
        </div>
        {!visible && (
          <div className="pocket" aria-hidden>
            <EmberIcon mood={mood} />
          </div>
        )}
        <form noValidate autoComplete="off" onSubmit={check}>
          <h3>{contact.formHeading}</h3>
          <p>{contact.formSubheading}</p>
          {contact.contactInstructions && (
            <p>{contact.contactInstructions}</p>
          )}
          {fieldDefs.map((field, i) => (
            <label
              key={field.label + i}
              onFocus={() => {
                if (i !== invalid) engage(i);
              }}
              onInput={() => engage(i)}
            >
              <span>0{i + 1}</span>
              {field.label}
              {i === 3 ? (
                <textarea
                  aria-invalid={invalid === i}
                  aria-describedby={invalid === i ? "form-status" : undefined}
                  required
                  rows={3}
                  placeholder={field.placeholder}
                  onInput={(e) =>
                    e.currentTarget.setCustomValidity(
                      e.currentTarget.value.trim() ? "" : "Enter a message.",
                    )
                  }
                />
              ) : (
                <input
                  aria-invalid={invalid === i}
                  aria-describedby={invalid === i ? "form-status" : undefined}
                  required
                  type={i === 1 ? "email" : "text"}
                  pattern={i === 1 ? undefined : ".*\\S.*"}
                  placeholder={field.placeholder}
                />
              )}
            </label>
          ))}
          <button type="submit" className="blue">
            {contact.submitButtonText}
          </button>
          <output id="form-status" aria-live="polite" role="status">
            {status}
          </output>
        </form>
      </div>
      {contact.showSocialLinks && <Links links={socialLinks} all />}
      <footer>
        <span>
          {footerText}
          {copyrightText ? ` · ${copyrightText}` : ""}
        </span>
        <a href="/">{backToTopLabel}</a>
      </footer>
    </section>
  );
}
