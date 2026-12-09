"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { TextReveal } from "@/components/motion/TextReveal";
import { Reveal } from "@/components/motion/Reveal";
import { CollageElement } from "@/components/collage/CollageElement";
import { usePointer } from "@/components/collage/usePointer";
import { GridPatch } from "@/components/collage/Marks";
import { experience, experienceIntro } from "@/data/experience";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";
import { cx } from "@/lib/utils";

/** Same rhythm as the archive's row hues, re-cut for paper: all three hold on cream. */
const ROW_HUES = ["var(--color-accent)", "var(--color-coral)", "var(--color-lime-deep)"];

/**
 * Experience: three focus areas, no timeline.
 *
 * Rows in the archive's vocabulary (number, big title, mono label) with the
 * archive's hover move: pointing at a row brings up that area's picture in a
 * taped paper print that rides the cursor. Touch screens have no hover, so
 * there the picture sits inline under the text instead.
 */
export function Experience() {
  const [hover, setHover] = useState<number | null>(null);
  const { px, py, onPointerMove, onPointerLeave } = usePointer();
  const reduce = useSafeReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);

  /* The print follows the pointer, eased so it trails rather than snaps. */
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 240, damping: 30, mass: 0.6 });
  const y = useSpring(my, { stiffness: 240, damping: 30, mass: 0.6 });
  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !listRef.current) return;
    const r = listRef.current.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };

  const active = hover !== null ? experience[hover] : null;
  /* The print stays mounted and only fades, so its springs are always
     subscribed (a spring whose source changes while unmounted keeps a stale
     target). Remember the last area so the picture holds while fading out. */
  const [shown, setShown] = useState(0);
  const print = experience[shown];

  return (
    <section
      id="experience"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="section-y relative scroll-mt-24 overflow-hidden bg-paper"
      aria-labelledby="experience-heading"
    >
      {/* ---- scenery: margins only; the rows are the composition ---- */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <GridPatch cell={28} className="absolute -right-[3vw] top-[8%] h-[30vw] w-[24vw] text-ink/[0.09]" />
        <CollageElement src="/collage/paper/blue-paper-strip.png" width="13vw" className="-left-[6vw] bottom-[10%]"
          rotate={-6} parallax={0.35} px={px} py={py} from="left" delay={0.15} desktopOnly />
        <CollageElement src="/collage/objects/coffee-cup.webp" width="6vw" className="right-[4vw] bottom-[8%]"
          rotate={8} parallax={0.55} px={px} py={py} delay={0.3} idle desktopOnly />
      </div>

      <div className="shell-wide relative">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="sticker sticker-accent">Experience</span>
            <TextReveal
              as="h2"
              id="experience-heading"
              className="t-display mt-6 max-w-[13ch] text-ink"
              lines={[<>Where the</>, <>work happens.</>]}
            />
          </div>
          <p className="note mb-2 hidden lg:block">hover one ↘</p>
        </div>

        <Reveal delay={1}>
          <p className="t-body measure-wide mt-8 text-muted-ink">{experienceIntro}</p>
        </Reveal>

        <div
          ref={listRef}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
          className="relative mt-[clamp(2.5rem,6vh,4rem)]"
        >
        <ol className="border-t border-[var(--line-paper)]">
          {experience.map((area, i) => {
            const on = hover === i;
            return (
              <li
                key={area.title}
                className="border-b border-[var(--line-paper)]"
                onPointerEnter={() => {
                  setHover(i);
                  setShown(i);
                }}
              >
                <Reveal delay={i + 1}>
                  <div className="grid grid-cols-12 items-baseline gap-x-4 gap-y-3 py-[clamp(1.4rem,3.2vh,2.4rem)]">
                    <span
                      className="t-meta tnum col-span-2 text-muted-ink transition-colors duration-300 md:col-span-1"
                      style={on ? { color: ROW_HUES[i % ROW_HUES.length] } : undefined}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    <div className="col-span-10 md:col-span-5">
                      <h3
                        className={cx(
                          "font-medium leading-[0.95] tracking-[-0.04em] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                          on ? "translate-x-2" : "text-ink",
                        )}
                        style={{
                          fontSize: "clamp(1.6rem,3.4vw,2.8rem)",
                          color: on ? ROW_HUES[i % ROW_HUES.length] : undefined,
                        }}
                      >
                        {area.title}
                      </h3>
                      <p className="t-label mt-2.5 text-muted-ink">{area.label}</p>
                    </div>

                    <div className="col-span-10 col-start-3 md:col-span-6 md:col-start-auto">
                      <p className="t-body text-muted-ink">{area.description}</p>
                      <p className="mt-3 text-[0.95rem] leading-[1.6] tracking-[-0.015em] text-ink/80">
                        {area.stack.map((t, j) => (
                          <span key={t}>
                            {t}
                            {j < area.stack.length - 1 ? (
                              <span aria-hidden="true" className="text-accent">{" / "}</span>
                            ) : null}
                          </span>
                        ))}
                      </p>

                      {/* No hover on touch: the picture sits inline instead. */}
                      <figure className="relative mt-5 max-w-sm border border-[var(--line-paper)] bg-frame p-1.5 shadow-[0_18px_40px_-28px_var(--shade)] lg:hidden">
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-ink-soft">
                          <Image src={area.image} alt="" fill sizes="(max-width: 640px) 80vw, 24rem" quality={72} className="object-cover" />
                        </div>
                        <Image
                          src="/collage/paper/black-tape.png"
                          alt=""
                          width={80}
                          height={43}
                          className="absolute -top-3 left-1/2 w-[3rem] -translate-x-1/2 -rotate-3"
                        />
                      </figure>
                    </div>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>

          {/* The print rides the pointer over the rows and fades away the
              moment you leave the list. Desktop only; decorative. */}
          {!reduce ? (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 z-20 hidden lg:block"
              style={{ x, y }}
            >
              <motion.div
                className="w-[clamp(18rem,24vw,24rem)] translate-x-[14%] -translate-y-1/2"
                initial={false}
                animate={active ? { opacity: 1, scale: 1, rotate: 2 } : { opacity: 0, scale: 0.94, rotate: -2 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="relative border border-[var(--line-paper)] bg-frame p-2 shadow-[0_30px_60px_-30px_var(--shade)]">
                  <div className="relative aspect-[4/3] overflow-hidden bg-ink-soft">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.div
                        key={print.image}
                        className="absolute inset-0"
                        initial={{ opacity: 0, scale: 1.04 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35 }}
                      >
                        <Image src={print.image} alt="" fill sizes="24vw" quality={80} className="object-cover" />
                      </motion.div>
                    </AnimatePresence>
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
            </motion.div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
