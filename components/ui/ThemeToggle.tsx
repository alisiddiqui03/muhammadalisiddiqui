"use client";

import { useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "motion/react";
import { cx } from "@/lib/utils";

type Theme = "light" | "dark";

const THEME_COLORS: Record<Theme, string> = {
  light: "#f2eee3",
  dark: "#0e0e10",
};

/* The <html data-theme> attribute is the single source of truth: the inline
   head script sets it before paint, and this store just watches it. */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}
const getSnapshot = (): Theme =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";
const getServerSnapshot = (): Theme => "light";

function applyTheme(next: Theme) {
  const root = document.documentElement;
  if (next === "dark") root.dataset.theme = "dark";
  else delete root.dataset.theme;
  try {
    localStorage.setItem("theme", next);
  } catch {
    /* private mode: the choice simply isn't remembered */
  }
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((m) => m.setAttribute("content", THEME_COLORS[next]));
}

const STARS = [
  { x: 14, y: 9, s: 2 },
  { x: 24, y: 19, s: 1.5 },
  { x: 33, y: 8, s: 1 },
  { x: 19, y: 25, s: 1 },
];

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const dark = theme === "dark";

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next: Theme = dark ? "light" : "dark";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };
    if (!doc.startViewTransition || reduce) {
      applyTheme(next);
      return;
    }
    /* A circle of the new theme grows out of the switch itself. */
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    const transition = doc.startViewTransition(() => applyTheme(next));
    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 700,
            easing: "cubic-bezier(0.76, 0, 0.24, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {});
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      onClick={toggle}
      className={cx(
        "group/theme -my-1.5 flex h-11 shrink-0 items-center rounded-full outline-offset-2 transition-transform duration-300 active:scale-95",
        className,
      )}
    >
      <span
        className={cx(
          "relative isolate block h-8 w-[3.75rem] overflow-hidden rounded-full p-[3px]",
          "shadow-[inset_0_1px_3px_rgba(0,0,0,0.25),0_6px_18px_-8px_var(--shade)]",
        )}
      >
      {/* Day sky */}
      <span
        aria-hidden="true"
        className={cx(
          "absolute inset-0 -z-10 transition-opacity duration-500",
          "bg-[linear-gradient(135deg,#ffe3b3_0%,#ffb59c_55%,#f58a6c_100%)]",
          dark ? "opacity-0" : "opacity-100",
        )}
      />
      {/* Night sky */}
      <span
        aria-hidden="true"
        className={cx(
          "absolute inset-0 -z-10 transition-opacity duration-500",
          "bg-[linear-gradient(135deg,#0b1030_0%,#1b2a6b_60%,#3157ff_140%)]",
          dark ? "opacity-100" : "opacity-0",
        )}
      />

      {/* Stars, twinkling in on the left once night falls */}
      <span aria-hidden="true" className="absolute inset-0 -z-10">
        {STARS.map((st, i) => (
          <motion.span
            key={i}
            className="absolute rounded-full bg-[#f4f1ea]"
            style={{ left: st.x, top: st.y, width: st.s, height: st.s }}
            initial={false}
            animate={
              dark
                ? { opacity: [0.4, 1, 0.4], scale: 1 }
                : { opacity: 0, scale: 0 }
            }
            transition={
              dark
                ? { duration: 2.4, repeat: Infinity, delay: i * 0.35 }
                : { duration: 0.2 }
            }
          />
        ))}
      </span>

      {/* Clouds, drifting on the right by day */}
      <motion.span
        aria-hidden="true"
        className="absolute right-[7px] top-[9px] -z-10 block h-[7px] w-[16px] rounded-full bg-white/85 shadow-[-5px_3px_0_-1px_rgba(255,255,255,0.7)]"
        initial={false}
        animate={dark ? { x: 20, opacity: 0 } : { x: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
      />

      {/* The knob: a sun by day, a cratered moon by night */}
      <motion.span
        aria-hidden="true"
        className="relative block h-[26px] w-[26px] rounded-full"
        initial={false}
        animate={{ x: dark ? 28 : 0, rotate: dark ? 360 : 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 30 }}
      >
        <span
          className={cx(
            "absolute inset-0 rounded-full transition-opacity duration-500",
            "bg-[radial-gradient(circle_at_35%_30%,#fff3b0_0%,#ffc83d_45%,#f59a1b_100%)]",
            "shadow-[0_0_0_3px_rgba(255,214,102,0.35),0_0_14px_2px_rgba(255,170,40,0.55)]",
            dark ? "opacity-0" : "opacity-100",
          )}
        />
        <span
          className={cx(
            "absolute inset-0 rounded-full transition-opacity duration-500",
            "bg-[radial-gradient(circle_at_35%_30%,#ffffff_0%,#e9e6dc_50%,#bdb8ab_100%)]",
            "shadow-[0_0_0_3px_rgba(154,171,255,0.25),0_0_16px_2px_rgba(154,171,255,0.55)]",
            dark ? "opacity-100" : "opacity-0",
          )}
        >
          <span className="absolute left-[6px] top-[7px] h-[5px] w-[5px] rounded-full bg-[#a9a497]/70" />
          <span className="absolute left-[14px] top-[13px] h-[7px] w-[7px] rounded-full bg-[#a9a497]/60" />
          <span className="absolute left-[8px] top-[17px] h-[3px] w-[3px] rounded-full bg-[#a9a497]/70" />
        </span>
        <AnimatePresence>
          {!dark && (
            <motion.span
              key="glint"
              className="absolute left-[6px] top-[5px] h-[6px] w-[6px] rounded-full bg-white/80 blur-[1px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
          )}
        </AnimatePresence>
      </motion.span>
      </span>
    </button>
  );
}
