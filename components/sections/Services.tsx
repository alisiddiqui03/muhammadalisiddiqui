"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { TextReveal } from "@/components/motion/TextReveal";
import { CollageElement } from "@/components/collage/CollageElement";
import { usePointer } from "@/components/collage/usePointer";
import { Cursor, GridPatch, Plus } from "@/components/collage/Marks";
import { cx } from "@/lib/utils";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";
import { projects } from "@/data/projects";
import { useMediaQuery } from "@/lib/useMediaQuery";

/**
 * Things I'm good at.
 *
 * One word per skill group, from his declared skills. Hovering one swaps the
 * piece on the right and the accent on the left, so the section is browsed
 * rather than read.
 *
 * The panel shows one of his own projects per word, taped to the wall like
 * the rest of the collage. The caption names that project and its real
 * stack, so the pairing illustrates the kind of work without claiming a
 * project used a technology it didn't.
 *
 * Below the desktop split (under 1024px) the side panel is hidden and the
 * list becomes a single open accordion: the print opens directly under the
 * tapped word, never at the foot of the section.
 */
const AREAS = [
  {
    id: "ai",
    word: "AI",
    does: "AI powered features · smart signals · automation",
    accent: "var(--color-accent)",
    shot: "quantiva-hq",
  },
  {
    id: "hybrid",
    word: "Hybrid apps",
    does: "Flutter · React Native · iOS & Android · Firebase",
    accent: "var(--color-lime-deep)",
    shot: "md-scents",
  },
  {
    id: "webapps",
    word: "Web apps",
    does: "Next.js · TypeScript · Node.js · REST & GraphQL",
    accent: "var(--color-coral)",
    shot: "trenndi",
  },
  {
    id: "crm",
    word: "CRM & SaaS",
    does: "dashboards · admin panels · PostgreSQL · MongoDB",
    accent: "var(--color-accent)",
    shot: "teztar",
  },
  {
    id: "commerce",
    word: "Commerce",
    does: "ecommerce · payments · checkout · Stripe & PayPal",
    accent: "var(--color-lime-deep)",
    shot: "shoeszilla",
  },
].map((a) => {
  const project = projects.find((p) => p.slug === a.shot && p.desktopImage);
  return {
    ...a,
    image: project?.desktopImage ?? null,
    caption: project
      ? [project.name, project.tech.slice(0, 2).join(", ")].filter(Boolean).join(" · ")
      : null,
  };
});

/** "Other" from his declared skills — a margin note rather than a fifth row. */
const ALSO = ["REST APIs", "CI/CD", "Agile", "Testing"];

export function Services() {
  const [active, setActive] = useState(0);
  /** Accordion mode: which word is open (null when the user closed it). */
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const stacked = useMediaQuery("(max-width: 1023px)");
  const reduce = useSafeReducedMotion();
  const current = AREAS[active];
  const { px, py, onPointerMove, onPointerLeave } = usePointer();

  return (
    <section
      id="skills"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="section-y relative scroll-mt-24 bg-paper"
      aria-labelledby="skills-heading"
    >
      {/* ---- scenery: the list is the subject, so this stays at the edges ----
          One dominant idea here is the pointer — you pick a word and a site
          appears — so the cursor is the only piece allowed near the middle. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <GridPatch cell={28} className="absolute -left-[4%] top-[18%] h-[34vw] w-[26vw] text-ink/[0.085]" />
        <CollageElement src="/collage/paper/coral-paper-strip.png" width="15vw" className="-left-[5vw] bottom-[12%]"
          rotate={-8} parallax={0.3} px={px} py={py} from="left" delay={0.15} desktopOnly />
        <CollageElement src="/collage/objects/flower-cobalt.png" width="7vw" className="right-[3vw] top-[6%]"
          rotate={9} parallax={0.5} px={px} py={py} delay={0.28} idle desktopOnly />
        <CollageElement src="/collage/doodles/scribble-loops.png" width="13vw" className="left-[42vw] top-[7%]"
          rotate={-6} opacity={0.5} parallax={0.45} px={px} py={py} delay={0.34} desktopOnly />
        <Cursor className="absolute right-[22vw] top-[42%] hidden h-8 w-7 text-accent/70 lg:block" />
        <Plus className="absolute bottom-[22%] right-[8%] hidden h-4 w-4 text-lime lg:block" />
      </div>

      <div className="shell-wide relative">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="sticker sticker-accent">Skills</span>
            <TextReveal
              as="h2"
              id="skills-heading"
              className="t-display mt-6 max-w-[13ch] text-ink"
              lines={[<>Things</>, <>I do.</>]}
            />
          </div>
          <p className="note mb-2">pick one →</p>
        </div>

        <div className="mt-[clamp(2.5rem,6vh,4rem)] grid grid-cols-1 gap-x-[clamp(2rem,4vw,4rem)] gap-y-8 lg:grid-cols-12">
          {/* the words */}
          <ul className="lg:col-span-7">
            {AREAS.map((a, i) => {
              const on = stacked ? openIdx === i : i === active;
              return (
                <li key={a.id} className="border-b border-[var(--line-paper)]">
                  <button
                    type="button"
                    onPointerEnter={(e) => {
                      if (!stacked && e.pointerType === "mouse") setActive(i);
                    }}
                    onFocus={() => {
                      if (!stacked) setActive(i);
                    }}
                    onClick={() => (stacked ? setOpenIdx((o) => (o === i ? null : i)) : setActive(i))}
                    aria-current={stacked ? undefined : on}
                    aria-expanded={stacked ? on : undefined}
                    aria-controls={stacked ? `skill-panel-${a.id}` : undefined}
                    className="group flex w-full items-center justify-between gap-4 py-[clamp(1rem,2.4vh,1.9rem)] text-left"
                  >
                    <span className="min-w-0">
                    <span
                      className={cx(
                        "block font-medium leading-[0.9] tracking-[-0.05em] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        on ? "translate-x-2" : "text-ink/30",
                      )}
                      style={{
                        fontSize: "clamp(2.2rem,6.4vw,5rem)",
                        color: on ? a.accent : undefined,
                      }}
                    >
                      {a.word}
                    </span>
                    <span
                      className={cx(
                        "t-label mt-2 block overflow-hidden text-muted-ink transition-all duration-500",
                        on ? "max-h-10 translate-x-2 opacity-100" : "max-h-0 opacity-0",
                      )}
                    >
                      {a.does}
                    </span>
                    </span>
                    {stacked ? (
                      <span
                        aria-hidden="true"
                        className={cx(
                          "relative h-3.5 w-3.5 shrink-0 text-ink/50 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                          on && "rotate-45",
                        )}
                      >
                        <span className="absolute left-0 top-1/2 h-px w-full bg-current" />
                        <span className="absolute left-1/2 top-0 h-full w-px bg-current" />
                      </span>
                    ) : null}
                  </button>

                  <AnimatePresence initial={false}>
                    {stacked && on ? (
                      <motion.div
                        key="panel"
                        id={`skill-panel-${a.id}`}
                        initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                        exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-1 pb-7 pt-3">
                          <SkillPrint area={a} />
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </li>
              );
            })}
            <li className="pt-5">
              <p className="note">also: {ALSO.join(" · ")}</p>
            </li>
          </ul>

          {/* the piece (desktop split only; below lg it opens inline) */}
          <div className="hidden lg:col-span-5 lg:block">
            {/* A taped print of one of his projects, in the same paper-and-
                tape language as the hero pins and the process scenes. Shown
                whole at 16:10 so nothing on the capture is sliced off. */}
            <div className="relative aspect-[6/5] w-full tilt-r">
              <AnimatePresence mode="wait" initial={false}>
                <motion.figure
                  key={current.id}
                  className="absolute inset-x-[4%] top-1/2 -translate-y-1/2"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.02 }}
                  transition={{ duration: reduce ? 0.2 : 0.7, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="relative border border-[var(--line-paper)] bg-frame p-2.5 shadow-[0_26px_50px_-28px_var(--shade)]">
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink-soft">
                      {current.image ? (
                        <Image
                          src={current.image}
                          alt=""
                          fill
                          quality={86}
                          sizes="(max-width: 1024px) 92vw, 34vw"
                          className="object-cover object-top"
                        />
                      ) : null}
                    </div>
                    <Image
                      src="/collage/paper/black-tape.png"
                      alt=""
                      width={80}
                      height={43}
                      className="absolute -top-3.5 left-1/2 w-[4rem] -translate-x-1/2 -rotate-3"
                    />
                    {current.caption ? (
                      <figcaption className="note mt-2.5 px-1">{current.caption}</figcaption>
                    ) : null}
                  </div>
                </motion.figure>
              </AnimatePresence>
              {/* The accent bar that used to edge the dark card is gone. With
                  the card removed it floated at the tilt's angle under the
                  piece and read as a stray rule; the active word already
                  carries the colour. */}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The taped print for one skill, used inline by the accordion. */
function SkillPrint({ area }: { area: (typeof AREAS)[number] }) {
  return (
    <figure className="relative border border-[var(--line-paper)] bg-frame p-2 shadow-[0_22px_44px_-26px_var(--shade)]">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink-soft">
        {area.image ? (
          <Image
            src={area.image}
            alt={area.caption ? `${area.caption.split(" · ")[0]} preview` : ""}
            fill
            quality={80}
            sizes="(max-width: 1023px) 92vw, 34vw"
            className="object-cover object-top"
          />
        ) : null}
      </div>
      <Image
        src="/collage/paper/black-tape.png"
        alt=""
        width={80}
        height={43}
        className="absolute -top-3 left-1/2 w-[3.4rem] -translate-x-1/2 -rotate-3"
      />
      {area.caption ? <figcaption className="note mt-2 px-1">{area.caption}</figcaption> : null}
    </figure>
  );
}
