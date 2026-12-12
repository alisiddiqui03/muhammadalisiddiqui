"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { portfolioProjects } from "@/data/portfolio";
import { TextReveal } from "@/components/motion/TextReveal";
import { Reveal } from "@/components/motion/Reveal";
import { ArrowUpRight } from "@/components/ui/Arrow";
import { PortfolioViewer } from "@/components/portfolio/stage/PortfolioViewer";
import type { ViewMode } from "@/components/portfolio/stage/PortfolioViewToggle";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";
import { prettyUrl, cx } from "@/lib/utils";
import { Halftone, Plus } from "@/components/collage/Marks";
import { useAiGuideOptional } from "@/context/AiGuideContext";
import { useMediaQuery, TOUCH_PREVIEW_QUERY } from "@/lib/useMediaQuery";
import type { PortfolioProject } from "@/data/projects";
import { CASE_STUDIES, PROJECT_TO_CASE } from "@/lib/seo/catalog";
import { AmbientDepth } from "@/components/ui/AmbientDepth";

/**
 * The archive — every project, as type.
 *
 * Rows, not cards. The list is the composition; the screenshot only appears
 * when a row is pointed at, riding the cursor so the eye never has to travel
 * to find it. On phones and touch tablets, where there is no hover, a tap
 * opens an inline preview drawer under the row instead (one at a time), and
 * tells the AI guide about the project exactly as a desktop hover does. The
 * full viewer or the live link only open from the drawer's own buttons.
 */
export function PortfolioArchive() {
  const [hover, setHover] = useState<number | null>(null);
  /** The list opens on the first five; the rest are one press away. */
  const [expanded, setExpanded] = useState(false);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<ViewMode>("desktop");
  const [origin, setOrigin] = useState("50% 50%");
  const reduce = useSafeReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);
  const guide = useAiGuideOptional();
  const touch = useMediaQuery(TOUCH_PREVIEW_QUERY);
  /** Touch only: the row whose preview drawer is open. */
  const [openRow, setOpenRow] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const openRowRef = useRef<number | null>(null);
  useEffect(() => {
    openRowRef.current = openRow;
  }, [openRow]);

  /* Leaving the section with a drawer open hands the guide back to the
     page, so it doesn't keep pitching a project from another section. */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !touch) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && openRowRef.current !== null) {
        setOpenRow(null);
        guide?.leaveProjects();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [touch, guide]);

  const toggleRow = (i: number, p: PortfolioProject) => {
    if (openRow === i) {
      setOpenRow(null);
      guide?.leaveProjects();
    } else {
      setOpenRow(i);
      guide?.hoverProject(p);
    }
  };

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const x = useSpring(px, { stiffness: 240, damping: 30, mass: 0.6 });
  const y = useSpring(py, { stiffness: 240, damping: 30, mass: 0.6 });

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !listRef.current) return;
    const r = listRef.current.getBoundingClientRect();
    px.set(e.clientX - r.left);
    py.set(e.clientY - r.top);
  };

  const openAt = useCallback((i: number, el: HTMLElement | null) => {
    if (el) {
      const r = el.getBoundingClientRect();
      setOrigin(
        `${(((r.left + r.width / 2) / window.innerWidth) * 100).toFixed(1)}% ${(((r.top + r.height / 2) / window.innerHeight) * 100).toFixed(1)}%`,
      );
    }
    setIndex(i);
    setMode("desktop");
    setOpen(true);
  }, []);

  const PREVIEW_ROWS = 5;
  const visible = expanded
    ? portfolioProjects
    : portfolioProjects.slice(0, PREVIEW_ROWS);
  const remaining = portfolioProjects.length - PREVIEW_ROWS;

  const active = hover !== null ? portfolioProjects[hover] : null;

  /** Four hues on a loop, so the wall has rhythm without turning rainbow.
      All four have to hold against midnight — near-black would vanish. */
  const ROW_HUES = [
    "var(--color-lime)",
    "var(--color-coral-soft)",
    "var(--color-paper)",
    "var(--color-accent-soft)",
  ];

  return (
    <>
      <section
        ref={sectionRef}
        id="work"
        className="theme-island section-y relative scroll-mt-24 overflow-hidden border-y border-[var(--line-paper)] bg-midnight text-paper"
        aria-labelledby="archive-heading"
      >
        {/* ---- scenery: near-black, so this is the quietest pass on the site.
             The rows are the composition; decoration only marks the margins. */}
        <AmbientDepth glow="top-right" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <Halftone gap={14} dot={2.4} className="absolute -right-[3%] top-[6%] h-[22vw] w-[16vw] text-accent/25" />
          <Halftone gap={14} dot={2.4} className="absolute -left-[9%] bottom-[8%] hidden h-[15vw] w-[11vw] text-lime/15 lg:block" />
          <Plus className="absolute right-[14%] bottom-[16%] hidden h-4 w-4 text-lime/70 lg:block" />
        </div>

        <div className="shell-wide relative">
          <span className="sticker sticker-lime">The archive</span>
          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <TextReveal
              as="h2"
              id="archive-heading"
              className="t-display max-w-[13ch] text-paper"
              lines={[<>Things</>, <>I&rsquo;ve made.</>]}
            />
            <Reveal delay={1} className="md:pb-4">
              <p className="note note-ink">
                {portfolioProjects.length} and counting <span aria-hidden="true">→</span>
              </p>
            </Reveal>
          </div>

          <div
            ref={listRef}
            className="relative mt-[clamp(3rem,7vh,5rem)]"
            onPointerMove={onMove}
            onPointerLeave={(e) => {
              if (e.pointerType !== "mouse") return;
              setHover(null);
              guide?.leaveProjects();
            }}
          >
            <ul id="archive-rows" className="relative z-10">
              {visible.map((p, i) => {
                const drawerOpen = touch && openRow === i;
                const kinds = (p.year ?? p.linkKind ?? "").split(" / ").filter(Boolean);
                return (
                <li key={p.slug} className="border-b border-white/20">
                  <button
                    type="button"
                    onPointerEnter={(e) => {
                      if (e.pointerType !== "mouse" || touch) return;
                      setHover(i);
                      guide?.hoverProject(p);
                    }}
                    onFocus={() => {
                      if (touch) return;
                      setHover(i);
                      guide?.hoverProject(p);
                    }}
                    onBlur={() => {
                      if (touch) return;
                      setHover(null);
                      guide?.leaveProjects();
                    }}
                    onClick={(e) => (touch ? toggleRow(i, p) : openAt(i, e.currentTarget))}
                    data-cursor={p.cursorTheme === "light" ? "view-light" : "view-dark"}
                    aria-expanded={touch ? drawerOpen : undefined}
                    aria-controls={touch ? `archive-drawer-${p.slug}` : undefined}
                    aria-label={`${p.name}, ${p.category}${p.year ? `, ${p.year}` : ""}. ${touch ? (drawerOpen ? "Hide preview." : "Show preview.") : "Open preview."}`}
                    className="group grid w-full grid-cols-12 items-baseline gap-x-4 gap-y-1 py-[clamp(0.95rem,1.9vh,1.5rem)] text-left md:gap-6"
                  >
                    <span
                      className={cx(
                        "t-meta tnum col-span-2 transition-all duration-300 md:col-span-1",
                        hover === i ? "-rotate-6" : "text-paper/45",
                      )}
                      style={hover === i ? { color: ROW_HUES[i % 4] } : undefined}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    <span
                      className={cx(
                        "col-span-10 flex min-w-0 items-center justify-between gap-3 text-[clamp(1.15rem,2.2vw,1.9rem)] tracking-[-0.025em] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:col-span-5",
                        hover === i || drawerOpen ? "translate-x-2 font-medium" : "text-paper/90",
                      )}
                      style={hover === i || drawerOpen ? { color: ROW_HUES[i % 4] } : undefined}
                    >
                      <span className="min-w-0">{p.name}</span>
                      {touch ? (
                        <span
                          aria-hidden="true"
                          className={cx(
                            "relative mr-2 h-3 w-3 shrink-0 text-paper/60 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                            drawerOpen && "rotate-45",
                          )}
                        >
                          <span className="absolute left-0 top-1/2 h-px w-full bg-current" />
                          <span className="absolute left-1/2 top-0 h-full w-px bg-current" />
                        </span>
                      ) : null}
                    </span>

                    <span
                      className={cx(
                        "col-span-10 col-start-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 md:col-span-3 md:col-start-auto",
                        !touch && "md:block",
                      )}
                    >
                      <span className="t-label text-paper/55">{p.category}</span>
                      {/* Touch: the link kinds as small pills on the category
                          line, so they never stack into a narrow column. */}
                      {kinds.map((k) => (
                        <span
                          key={k}
                          className="t-meta whitespace-nowrap rounded-full border border-white/20 px-2 py-0.5 text-[0.62rem] text-paper/60 md:hidden"
                        >
                          {k}
                        </span>
                      ))}
                    </span>

                    <span className="t-meta tnum hidden text-paper/45 md:col-span-3 md:block md:whitespace-nowrap md:text-right">
                      {/* No years were recorded, so the column carries the
                          kind of link instead — real data, never a guess. */}
                      {p.year ?? p.linkKind ?? ""}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {drawerOpen ? (
                      <motion.div
                        key="drawer"
                        id={`archive-drawer-${p.slug}`}
                        initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                        exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <ProjectDrawer p={p} onCaseStudy={(el) => openAt(i, el)} />
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </li>
                );
              })}
            </ul>

            {/* The preview rides the pointer. Behind the rows so the type
                always wins, and gone the moment you leave the list. */}
            <AnimatePresence>
              {active?.hasShot && !reduce ? (
                <motion.div
                  key="preview"
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-0 z-0 hidden w-[clamp(20rem,26vw,26rem)] lg:block"
                  style={{ x, y, translateX: "-50%", translateY: "-50%" }}
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="relative border border-[var(--line-paper)] bg-frame p-2 shadow-[0_30px_60px_-30px_var(--shade)]">
                    <div className="relative aspect-[16/10] overflow-hidden bg-ink-soft">
                      <Image
                        src={active.desktopImage}
                        alt=""
                        fill
                        sizes="26vw"
                        quality={70}
                        className="object-cover object-top"
                      />
                    </div>
                    <Image
                      src="/collage/paper/black-tape.png"
                      alt=""
                      width={80}
                      height={43}
                      className="absolute -top-3.5 left-1/2 w-[3.4rem] -translate-x-1/2 -rotate-3"
                    />
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <button
              type="button"
              onClick={() => {
                setExpanded((v) => !v);
                setHover(null);
                if (openRow !== null) {
                  setOpenRow(null);
                  guide?.leaveProjects();
                }
              }}
              aria-expanded={expanded}
              aria-controls="archive-rows"
              data-cursor="cta"
              className="tap group flex items-center gap-3 border-b border-white/25 pb-2 transition-colors hover:border-paper/70"
            >
              <span className="t-label text-paper">
                {expanded ? "Show less" : "View more"}
              </span>
              {!expanded ? (
                <span className="t-meta tnum text-paper/55">+{remaining}</span>
              ) : null}
              <svg
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className={cx(
                  "h-3.5 w-3.5 text-paper/70 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  expanded ? "rotate-180" : "group-hover:translate-y-0.5",
                )}
              >
                <path
                  d="M8 3v10M3.75 8.75 8 13l4.25-4.25"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="square"
                />
              </svg>
            </button>

            <p className="t-meta text-paper/55">
              {expanded
                ? `${portfolioProjects.length} projects`
                : `Showing ${PREVIEW_ROWS} of ${portfolioProjects.length}`}
            </p>
            {active?.url ? (
              <a
                href={active.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group t-label flex items-center gap-2 text-paper/70 transition-colors hover:text-paper"
              >
                {active.displayUrl ?? prettyUrl(active.url)}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            ) : null}
          </div>

          {/* Deep dives: crawlable links to every engineering case study. */}
          <div className="mt-[clamp(3rem,7vh,4.5rem)]">
            <p className="t-label text-paper/55">Engineering case studies</p>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {CASE_STUDIES.map((c) => (
                <li key={c.slug}>
                  <a
                    href={`/work/${c.slug}`}
                    className="group flex h-full flex-col justify-between gap-4 rounded-2xl border border-white/15 p-4 transition-colors hover:border-white/45"
                  >
                    <span>
                      <span className="t-label block text-[0.55rem] text-paper/50">{c.category}</span>
                      <span className="mt-2 block text-[1.02rem] leading-snug text-paper">{c.title}</span>
                    </span>
                    <span className="flex items-center gap-1.5 text-[0.82rem] text-paper/70 group-hover:text-paper">
                      Read case study
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <PortfolioViewer
        open={open}
        index={index}
        mode={mode}
        projects={portfolioProjects}
        origin={origin}
        onModeChange={setMode}
        onClose={() => setOpen(false)}
        onIndexChange={setIndex}
      />
    </>
  );
}

/** Touch preview drawer: the shot, what it is, and the only two ways out. */
function ProjectDrawer({
  p,
  onCaseStudy,
}: {
  p: PortfolioProject;
  onCaseStudy: (el: HTMLElement) => void;
}) {
  const shot = p.desktopImage || p.mobileImage;
  return (
    <div className="grid grid-cols-12 gap-x-4 pb-6 pt-1">
      <div className="col-span-12 sm:col-span-10 sm:col-start-3">
        <div className="relative border border-white/15 bg-white/[0.04] p-1.5 shadow-[0_24px_44px_-26px_rgba(0,0,0,0.8)]">
          <div className="relative aspect-[16/10] overflow-hidden bg-ink-soft">
            {shot ? (
              <Image
                src={shot}
                alt={`${p.name} preview`}
                fill
                sizes="(max-width: 767px) 92vw, 70vw"
                quality={72}
                className="object-cover object-top"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <span className="t-display text-paper/20">{p.name.slice(0, 1)}</span>
              </div>
            )}
          </div>
        </div>

        {p.summary ? (
          <p className="mt-4 text-[0.95rem] leading-relaxed text-paper/75">{p.summary}</p>
        ) : null}

        {p.tech?.length ? (
          <ul className="mt-3.5 flex flex-wrap gap-1.5" aria-label="Tech stack">
            {p.tech.slice(0, 6).map((t) => (
              <li key={t} className="t-meta rounded-full bg-white/[0.08] px-2.5 py-1 text-[0.66rem] text-paper/70">
                {t}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          {p.url ? (
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-paper px-5 text-[0.92rem] font-medium text-ink transition-colors hover:bg-lime"
            >
              {p.linkLabel && p.linkKind !== "live" ? p.linkLabel : "Open Live Project"}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ) : null}
          <button
            type="button"
            onClick={(e) => onCaseStudy(e.currentTarget)}
            className={cx(
              "inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[0.92rem] font-medium transition-colors",
              p.url
                ? "border border-white/25 text-paper hover:border-paper"
                : "bg-paper text-ink hover:bg-lime",
            )}
          >
            Full Preview
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
          {PROJECT_TO_CASE[p.slug] ? (
            <a
              href={`/work/${PROJECT_TO_CASE[p.slug]}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-5 text-[0.92rem] font-medium text-paper transition-colors hover:border-paper"
            >
              Read Case Study
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
