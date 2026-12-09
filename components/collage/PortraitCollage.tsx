"use client";

import Image from "next/image";
import { motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { me, portrait } from "@/lib/site";
import { cx } from "@/lib/utils";
import { GridPatch } from "@/components/collage/Marks";

export type PortraitCrop = "tall" | "bust" | "frame";

/**
 * The portrait, on its own layer.
 *
 * Three full-length figures, one per section (Hero `tall`, About `frame`,
 * Contact `bust`), so he is never the same picture twice on one page. Their
 * paths and intrinsic sizes live in `portrait.sources` in `lib/site.ts`.
 *
 * Until real figures are supplied (`portrait.hasPortrait === false`), each
 * slot renders a paper monogram card in exactly the same 3:4 box, so the
 * composition around it — type crossing low, notes pointing at it — holds
 * rather than collapsing. Flip the flag and the photographs drop in with no
 * other change.
 */
export function PortraitCollage({
  crop = "tall",
  className,
  width,
  rotate = 0,
  parallax = 0,
  px,
  py,
  priority = false,
  z = 20,
  delay = 0,
}: {
  crop?: PortraitCrop;
  className?: string;
  width?: string;
  rotate?: number;
  parallax?: number;
  px?: MotionValue<number>;
  py?: MotionValue<number>;
  priority?: boolean;
  z?: number;
  delay?: number;
}) {
  const zero = useMotionValue(0);
  const x = useTransform(px ?? zero, (v) => v * parallax * 22);
  const y = useTransform(py ?? zero, (v) => v * parallax * 14);
  const source = portrait.sources[crop];

  return (
    <motion.div
      className={cx("absolute select-none", className)}
      style={{ width, zIndex: z, x, y }}
    >
      <motion.div
        initial={{ opacity: 0, y: 58, scale: 0.965 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1], delay }}
        style={{ rotate }}
      >
        {portrait.hasPortrait ? (
          <Image
            src={source.src}
            alt={portrait.alt}
            width={source.w}
            height={source.h}
            quality={92}
            priority={priority}
            sizes="(max-width: 1024px) 62vw, 34vw"
            className="h-auto w-full drop-shadow-[0_24px_40px_var(--shade)]"
          />
        ) : (
          <PortraitPlaceholder ratio={`${source.w} / ${source.h}`} />
        )}
      </motion.div>
    </motion.div>
  );
}

/**
 * Same footprint as a figure: a cut paper card, taped, with a faint grid and
 * the monogram where a face would sit — in the top third, so the hero's
 * headline still crosses it low, as it was composed to.
 */
function PortraitPlaceholder({ ratio }: { ratio: string }) {
  return (
    <div aria-hidden="true" className="relative w-full" style={{ aspectRatio: ratio }}>
      <div
        className="absolute inset-x-[14%] inset-y-[4%] overflow-hidden bg-paper-soft shadow-[0_22px_38px_-18px_rgba(16,16,16,0.35)]"
        style={{ borderRadius: "18px 6px 16px 5px" }}
      >
        <GridPatch cell={26} className="absolute inset-0 h-full w-full text-ink/[0.08]" />
        <span
          className="serif-i absolute left-1/2 top-[14%] -translate-x-1/2 leading-none text-coral"
          style={{ fontSize: "clamp(4.5rem, 11vw, 10rem)" }}
        >
          {me.initials}
        </span>
      </div>
      <Image
        src="/collage/paper/black-tape.png"
        alt=""
        width={80}
        height={43}
        className="absolute left-1/2 top-[1%] w-[22%] -translate-x-1/2 -rotate-3"
      />
    </div>
  );
}
