"use client";

import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useSpring } from "motion/react";
import {
  GUIDE_NAME,
  currentLine,
  useAiGuide,
  type GuidePose,
  type GuideSection,
  type GuideLine,
} from "@/context/AiGuideContext";
import { useModals } from "@/components/forms/ModalProvider";
import { siteConfig } from "@/lib/site";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";
import { cx } from "@/lib/utils";

/* ==========================================================================
   AI GUIDE: next generation robotics companion

   One robot for the whole page, positioned `fixed` and driven by springs:
   large in the hero (pinned between the two headline lines, read every
   frame so it scrolls with the page), then a compact guide parked bottom
   right. It boots asleep, wakes after a second, and narrates whichever
   section (or Process step, or hovered project) is in view.

   Voice uses speechSynthesis. Browsers allow audio only after a user
   gesture, so it starts muted with a "tap to unmute voice" hint.
   ========================================================================== */

const BASE_W = 220;
const BASE_H = 250;
const RATIO = BASE_H / BASE_W;

/** Robot heights in px. */
const HERO_H_DESKTOP = 210;
const HERO_H_MOBILE = 150;
const DOCK_H_DESKTOP = 92;
const DOCK_H_MOBILE = 70;
const MOBILE_BP = 768;
const BUBBLE_MAX = 275;
const SLEEP_MS = 1000;
/** Phones: how long a finished line stays open before folding away. */
const MOBILE_HOLD_MS = 4200;

const SECTION_IDS: Array<[string, GuideSection]> = [
  ["top", "hero"],
  ["work", "work"],
  ["about", "about"],
  ["experience", "experience"],
  ["skills", "skills"],
  ["process", "process"],
  ["proof", "proof"],
  ["faq", "faq"],
  ["contact", "contact"],
];

const AI = { cyan: "#06B6D4", blue: "#3B82F6", violet: "#8B5CF6", magenta: "#EC4899" };

const STORAGE_KEY = "ai-guide:minimized";
const NEVER = () => () => {};
const useMounted = () => useSyncExternalStore(NEVER, () => true, () => false);

/* ------------------------------------------------------------------ voice */

const PREFERRED_VOICES = [
  "Samantha",
  "Google US English",
  "Microsoft Aria",
  "Microsoft Jenny",
  "Microsoft Guy",
  "Karen",
  "Daniel",
  "Alex",
];

export function pickVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  for (const name of PREFERRED_VOICES) {
    const v = voices.find((x) => x.name.includes(name) && x.lang.startsWith("en"));
    if (v) return v;
  }
  return (
    voices.find((v) => v.lang === "en-US" && v.localService) ??
    voices.find((v) => v.lang === "en-US") ??
    voices.find((v) => v.lang.startsWith("en")) ??
    null
  );
}

/** What the synthesiser reads: arrows and symbols out, "&" spoken. */
export function speakable(text: string): string {
  return text
    .replace(/[↓↑↗→←]/g, "")
    .replace(/UI\/UX/g, "U I and U X")
    .replace(/&/g, "and")
    .replace(/\s+/g, " ")
    .trim();
}

/* ------------------------------------------------------------------ poses */

type ArmPose = { left: number | number[]; right: number | number[]; tilt: number };

/** Arm angles in degrees from hanging down (positive = clockwise). Arrays loop. */
const POSES: Record<GuidePose | "rest" | "sleep", ArmPose> = {
  sleep: { left: 4, right: -4, tilt: 7 },
  rest: { left: 10, right: -10, tilt: 0 },
  wave: { left: 10, right: [-140, -104, -140], tilt: 3 },
  beckon: { left: [78, 102, 78], right: -8, tilt: -4 },
  think: { left: -26, right: 148, tilt: -7 },
  present: { left: [52, 64, 52], right: [-52, -64, -52], tilt: 0 },
  badge: { left: 12, right: -164, tilt: 4 },
  point: { left: [88, 96, 88], right: -10, tilt: -5 },
};

/* ================================================================ HERO SLOT */

/** The hero's robot spot: an invisible box the bot measures to sit in. */
export function AiGuideHeroSlot({ className, width }: { className?: string; width?: string }) {
  const { registerHeroSlot } = useAiGuide();
  return (
    <div
      ref={registerHeroSlot}
      aria-hidden="true"
      className={cx("pointer-events-none absolute aspect-[3/4]", className)}
      style={{ width }}
    />
  );
}

/* ===================================================================== BOT */

type Mode = "hero" | "dock";

export function AiGuideBot() {
  const mounted = useMounted();
  if (!mounted) return null;
  return <GuideBot />;
}

function GuideBot() {
  const {
    activeSection,
    setActiveSection,
    processStep,
    setProcessStep,
    projectFocus,
    heroSlot,
    chatOpen,
    openChat,
    consultationBooked,
    mediaAudible,
    setMediaAudible,
  } = useAiGuide();
  const { open: modalOpen } = useModals();
  const reduce = useSafeReducedMotion();
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [awake, setAwake] = useState(false);
  const [minimized, setMinimized] = useState(() => {
    try {
      return window.sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [mode, setMode] = useState<Mode>("hero");
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < MOBILE_BP);
  const [onDark, setOnDark] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [typed, setTyped] = useState<{ id: string; n: number }>({ id: "", n: 0 });
  const [bubbleW, setBubbleW] = useState(BUBBLE_MAX);

  const rootRef = useRef<HTMLDivElement>(null);
  const spokenRef = useRef<string | null>(null);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);

  const line: GuideLine = currentLine(activeSection, processStep, projectFocus);
  const typedCount = !awake ? 0 : reduce ? line.text.length : typed.id === line.id ? typed.n : 0;
  const typing = awake && typedCount < line.text.length;
  /* The chat drawer takes the bot's corner: hide it (and its voice) meanwhile. */
  const hidden = modalOpen !== null || chatOpen;

  /* Phones: the bubble folds away while the reader scrolls and a few
     seconds after each line finishes, so it never sits on paragraphs or
     form fields. A new line opens it again; tapping the robot reopens it. */
  const [collapsedFor, setCollapsedFor] = useState<string | null>(null);
  const [scrolling, setScrolling] = useState(false);
  /* Phones, hero: the card starts folded (the robot shows its "•••" tag)
     so it never covers the headline, intro or the hero CTAs; a tap opens it. */
  const [heroOpened, setHeroOpened] = useState(false);
  const collapsed = isMobile && awake && (scrolling || collapsedFor === line.id || (mode === "hero" && !heroOpened));
  const lineIdRef = useRef(line.id);
  useEffect(() => {
    lineIdRef.current = line.id;
  }, [line.id]);

  useEffect(() => {
    if (!isMobile) return;
    let settle = 0;
    let active = false;
    let lastY = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - lastY) < 24) return;
      lastY = window.scrollY;
      if (!active) {
        active = true;
        setScrolling(true);
      }
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        active = false;
        setScrolling(false);
      }, 650);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(settle);
    };
  }, [isMobile]);

  useEffect(() => {
    if (!isMobile || !awake || typing || collapsed) return;
    const t = window.setTimeout(() => setCollapsedFor(lineIdRef.current), MOBILE_HOLD_MS);
    return () => window.clearTimeout(t);
  }, [isMobile, awake, typing, collapsed, line.id]);

  /* -------------------------------------------------------- boot sequence */

  useEffect(() => {
    const t = window.setTimeout(() => setAwake(true), reduce ? 0 : SLEEP_MS);
    return () => window.clearTimeout(t);
  }, [reduce]);

  /* ------------------------------------------------------------ position */

  const x = useSpring(0, { stiffness: 105, damping: 20, mass: 0.9 });
  const y = useSpring(0, { stiffness: 105, damping: 20, mass: 0.9 });
  const w = useSpring(DOCK_H_DESKTOP / RATIO, { stiffness: 105, damping: 20, mass: 0.9 });
  const modeRef = useRef<Mode>("hero");
  const glideUntil = useRef(0);
  const placed = useRef(false);
  /* Docked rail: 0 is bottom right, higher numbers step up the right edge
     to just under the header. Chosen by how much page text would sit under
     the bubble on each (see the loop). */
  const rail = useRef(0);
  const railVotes = useRef<{ want: number; count: number }>({ want: 0, count: 0 });

  useEffect(() => {
    const heroEl = document.getElementById("top");
    if (!heroEl) return;
    const io = new IntersectionObserver(
      ([e]) => {
        const next: Mode = e.intersectionRatio >= 0.55 ? "hero" : "dock";
        if (next !== modeRef.current) {
          modeRef.current = next;
          glideUntil.current = performance.now() + 1200;
          setMode(next);
        }
      },
      { threshold: [0, 0.3, 0.55, 0.8, 1] },
    );
    io.observe(heroEl);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < MOBILE_BP);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  /* Every section reports in, through a thin band across the middle of the
     viewport, so even the long pinned Process section and the FAQ keep the
     guide talking. */
  useEffect(() => {
    const els = SECTION_IDS.map(([id, key]) => [document.getElementById(id), key] as const).filter(
      (pair): pair is readonly [HTMLElement, GuideSection] => Boolean(pair[0]),
    );
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const match = els.find(([el]) => el === e.target);
          if (match) setActiveSection(match[1]);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    els.forEach(([el]) => io.observe(el));

    /* Phones: Process runs as a stacked list (the pinned desktop journey is
       hidden), so each step reports itself the same way. On desktop these
       are display:none and never intersect; the section's own scroll drives
       the step there. */
    const steps = Array.from(document.querySelectorAll<HTMLElement>("[data-guide-step]"));
    const stepIo = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = Number((e.target as HTMLElement).dataset.guideStep);
          if (Number.isFinite(i)) setProcessStep(i);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    steps.forEach((el) => stepIo.observe(el));

    return () => {
      io.disconnect();
      stepIo.disconnect();
    };
  }, [setActiveSection, setProcessStep]);

  /* Placement loop: hero pins to the gap between the headline lines (large),
     dock parks bottom right (compact). Mode changes morph on springs. */
  useEffect(() => {
    if (minimized) return;
    let frame = 0;
    let lastSample = 0;
    let lastRail = 0;
    const h1 = document.getElementById("hero-heading");
    const h2 = document.getElementById("hero-heading-2");

    const tick = (now: number) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const mobile = vw < MOBILE_BP;
      let tx: number;
      let ty: number;
      let th: number;

      if (modeRef.current === "hero" && heroSlot && h1 && h2) {
        const a = h1.getBoundingClientRect();
        const b = h2.getBoundingClientRect();
        const s = heroSlot.getBoundingClientRect();
        const gap = Math.max(90, b.top - a.bottom);
        th = Math.min(mobile ? HERO_H_MOBILE : HERO_H_DESKTOP, gap * 0.86);
        tx = s.left + s.width / 2 - th / RATIO / 2;
        ty = a.bottom + (gap - th) / 2;
      } else {
        th = mobile ? DOCK_H_MOBILE : DOCK_H_DESKTOP;
        tx = vw - (mobile ? 12 : 20) - th / RATIO;
        const ys = dockRails(vh, th, bubbleHeight(rootRef.current), mobile);
        ty = ys[mobile ? 0 : rail.current] ?? ys[0];
      }
      const tw = th / RATIO;

      const gliding = now < glideUntil.current && !reduce;
      if (!placed.current || reduce || (!gliding && modeRef.current === "hero")) {
        x.jump(tx);
        y.jump(ty);
        w.jump(tw);
        placed.current = true;
      } else {
        x.set(tx);
        y.set(ty);
        w.set(tw);
      }

      if (now - lastSample > 260) {
        lastSample = now;
        /* Bubble width: up to 270px, never past the left edge. */
        const next = Math.max(200, Math.min(mobile ? 255 : BUBBLE_MAX, Math.floor(tx - 26)));
        setBubbleW((prev) => (Math.abs(prev - next) > 2 ? next : prev));
        setOnDark(isDarkAt(tx + tw / 2, ty + th / 2, rootRef.current));

        if (modeRef.current === "dock" && !mobile && !reduce && now - lastRail > 520) {
          lastRail = now;
          const bh = bubbleHeight(rootRef.current);
          const bw = Math.max(200, Math.min(BUBBLE_MAX, Math.floor(tx - 26)));
          const ys = dockRails(vh, th, bh, false);
          const scores = ys.map((ry) => textUnder(tx - 14 - bw, ry + th - bh, bw + 14 + tw, bh, rootRef.current));
          if (rail.current >= ys.length) rail.current = 0;
          const best = scores.indexOf(Math.min(...scores));
          if (best !== rail.current && scores[best] < (scores[rail.current] ?? Infinity)) {
            const v = railVotes.current;
            if (v.want === best) v.count += 1;
            else railVotes.current = { want: best, count: 1 };
            if (railVotes.current.count >= 2) {
              rail.current = best;
              railVotes.current = { want: best, count: 0 };
              glideUntil.current = now + 900;
            }
          } else {
            railVotes.current = { want: rail.current, count: 0 };
          }
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [minimized, heroSlot, reduce, x, y, w]);

  /* --------------------------------------------------------- typewriter */

  useEffect(() => {
    if (!awake || reduce || paused) return;
    const id = line.id;
    const total = line.text.length;
    let n = typed.id === id ? typed.n : 0;
    if (n >= total) return;
    const timer = window.setInterval(() => {
      n = Math.min(total, n + 2);
      setTyped({ id, n });
      if (n >= total) window.clearInterval(timer);
    }, 24);
    return () => window.clearInterval(timer);
    // `typed` is read once to resume after a pause, not re-subscribed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [awake, line.id, line.text, paused, reduce]);

  /* -------------------------------------------------------------- voice */

  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const load = () => {
      voiceRef.current = pickVoice(synth.getVoices());
    };
    load();
    synth.addEventListener("voiceschanged", load);
    return () => {
      synth.removeEventListener("voiceschanged", load);
      synth.cancel();
    };
  }, [supported]);

  const speak = useCallback((text: string) => {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(speakable(text));
    if (voiceRef.current) u.voice = voiceRef.current;
    u.lang = voiceRef.current?.lang ?? "en-US";
    u.rate = 1.03;
    u.pitch = 1.02;
    u.onstart = () => setSpeaking(true);
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    synth.speak(u);
  }, []);

  /* A page video with sound on (Proof Wall) silences the voice outright. */
  const voiceOn = supported && awake && !muted && !minimized && !hidden && !mediaAudible;

  /* Rapid changes (fast scrolling, sweeping across project rows) cancel at
     once and only speak the line that settles for a moment. */
  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    if (!voiceOn) {
      synth.cancel();
      spokenRef.current = null;
      return;
    }
    if (paused || spokenRef.current === line.id) return;
    synth.cancel();
    const t = window.setTimeout(() => {
      spokenRef.current = line.id;
      speak(line.text);
    }, 220);
    return () => window.clearTimeout(t);
  }, [supported, voiceOn, paused, line.id, line.text, speak]);

  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    if (paused) synth.pause();
    else if (synth.paused) synth.resume();
  }, [paused, supported]);

  /* ------------------------------------------------------------ actions */

  const go = useCallback((target: string) => {
    const el = document.querySelector(target);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 8;
    const ev = new CustomEvent("site:scroll-to", { detail: { top }, cancelable: true });
    if (window.dispatchEvent(ev)) window.scrollTo({ top, behavior: "smooth" });
  }, []);

  const setMin = (v: boolean) => {
    setMinimized(v);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, v ? "1" : "0");
    } catch {
      /* storage unavailable: it just won't persist */
    }
    if (v && supported) window.speechSynthesis.cancel();
    placed.current = false;
  };

  const onRobotTap = () => {
    if (collapsed) {
      setScrolling(false);
      setCollapsedFor(null);
      setHeroOpened(true);
      return;
    }
    /* Floating (docked) robot: a tap opens the two way chat. In the hero
       it keeps its original job of switching the voice on. */
    if (mode === "dock") {
      openChat();
      return;
    }
    if (supported && muted) setMuted(false);
  };

  /* ------------------------------------------------------------- render */

  if (minimized) {
    return (
      <AnimatePresence>
        {!hidden ? (
          <motion.button
            key="ai-guide-badge"
            type="button"
            onClick={() => setMin(false)}
            aria-label={`Restore ${GUIDE_NAME}, the AI guide`}
            className="group fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-[0_0_0_4px_#fff,0_14px_30px_-12px_rgba(16,16,16,0.55)] transition-transform duration-300 hover:-translate-y-0.5"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <span
              aria-hidden="true"
              className="absolute -inset-1 rounded-full opacity-70 blur-md"
              style={{ background: `conic-gradient(${AI.cyan}, ${AI.blue}, ${AI.violet}, ${AI.magenta}, ${AI.cyan})` }}
            />
            <span aria-hidden="true" className="absolute inset-0 rounded-full bg-frame" />
            <AlixHead className="relative h-9 w-9" />
            <span className="t-label pointer-events-none absolute -top-9 right-0 whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-[0.6rem] text-paper opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              {GUIDE_NAME} · AI Guide
            </span>
          </motion.button>
        ) : null}
      </AnimatePresence>
    );
  }

  /* Phones have no room beside the large hero robot, so there the bubble
     sits at the foot of the screen; everywhere else it sits to the left. */
  const bubbleFixedBottom = mode === "hero" && isMobile;

  const pill = (
    <ControlPill
      supported={supported}
      muted={muted}
      paused={paused}
      onMute={() => {
        /* Turning the voice on hands audio back to Alix: mute the video. */
        if (muted && mediaAudible) setMediaAudible(false);
        setMuted((m) => !m);
      }}
      onPause={() => setPaused((p) => !p)}
      onMinimize={() => setMin(true)}
    />
  );

  const bubble = (
    <SpeechBubble
      key="bubble"
      line={line}
      awake={awake}
      typedCount={typedCount}
      typing={typing}
      speaking={speaking}
      onDark={onDark && mode === "dock"}
      fixedBottom={bubbleFixedBottom}
      align={mode === "hero" ? "center" : "bottom"}
      width={bubbleW}
      onChip={go}
      onAsk={() => openChat({ tab: "chat" })}
      onFit={() => openChat({ tab: "fit" })}
      status={consultationBooked ? siteConfig.alixStatus.booked : siteConfig.alixStatus.open}
      booked={consultationBooked}
      footer={pill}
    />
  );

  return (
    <>
      <motion.div
        ref={rootRef}
        data-ai-guide=""
        className="fixed left-0 top-0 z-[110]"
        style={{ x, y, width: w }}
        animate={{ opacity: hidden ? 0 : 1 }}
        transition={{ duration: 0.3 }}
        aria-hidden={hidden}
      >
        <div className={cx("relative", hidden && "pointer-events-none")}>
          <button
            type="button"
            onClick={onRobotTap}
            aria-label={
              collapsed
                ? `Show ${GUIDE_NAME}'s message`
                : supported && muted
                  ? `${GUIDE_NAME}, Ali's AI companion: tap to hear it talk`
                  : `${GUIDE_NAME}, Ali's AI companion`
            }
            aria-expanded={isMobile ? !collapsed : undefined}
            className="relative block w-full cursor-pointer"
          >
            <AnimatePresence>
              {collapsed ? (
                <motion.span
                  key="peek"
                  aria-hidden="true"
                  className="absolute -left-1 top-[6%] z-10 flex h-6 items-center gap-[3px] rounded-full rounded-br-sm bg-ink px-2 shadow-[0_6px_14px_-6px_var(--shade)]"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="block h-[4px] w-[4px] rounded-full bg-paper"
                      animate={reduce ? undefined : { opacity: [0.35, 1, 0.35] }}
                      transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.18 }}
                    />
                  ))}
                </motion.span>
              ) : null}
            </AnimatePresence>
            <Robot
              pose={line.pose}
              awake={awake}
              speaking={speaking || typing}
              paused={paused}
              reduce={reduce}
              onDark={onDark && mode === "dock"}
              rootRef={rootRef}
            />
          </button>
          <AnimatePresence>{!bubbleFixedBottom && !collapsed ? bubble : null}</AnimatePresence>
        </div>
      </motion.div>

      {bubbleFixedBottom ? (
        <div className="pointer-events-none fixed inset-x-3 bottom-3 z-[110] flex justify-center">
          <AnimatePresence>{!hidden && !collapsed ? bubble : null}</AnimatePresence>
        </div>
      ) : null}
    </>
  );
}

/** Luminance of the first painted background under a point, ignoring the bot. */
function isDarkAt(px: number, py: number, self: HTMLElement | null): boolean {
  const stack = document.elementsFromPoint(Math.round(px), Math.round(py));
  for (const el of stack) {
    if (self && self.contains(el)) continue;
    let node: Element | null = el;
    while (node && node !== document.documentElement) {
      const bg = getComputedStyle(node).backgroundColor;
      const m = bg.match(/rgba?\(([^)]+)\)/);
      if (m) {
        const [r, g, b, a = "1"] = m[1].split(",").map((v) => v.trim());
        if (parseFloat(a) > 0.5) {
          const L = (0.2126 * +r + 0.7152 * +g + 0.0722 * +b) / 255;
          return L < 0.4;
        }
      }
      node = node.parentElement;
    }
    return false;
  }
  return false;
}

/** The bubble's rendered height (it sits inside the bot's root). */
function bubbleHeight(root: HTMLElement | null): number {
  const el = root?.querySelector<HTMLElement>("[role=status]");
  return el ? el.offsetHeight : 150;
}

/**
 * Robot top positions for the docked rails, bottom first, stepping up the
 * right edge; the bubble (which sits bottom aligned beside the robot) always
 * stays below the fixed header.
 */
function dockRails(vh: number, th: number, bh: number, mobile: boolean): number[] {
  const bottom = (mobile ? vh - 12 : vh - 24) - th;
  if (mobile) return [bottom];
  const upper = 88 + bh - th;
  if (upper >= bottom) return [bottom];
  const steps = 4;
  return Array.from({ length: steps + 1 }, (_, i) => Math.round(bottom - ((bottom - upper) * i) / steps));
}

const TEXT_SELECTOR = "h1,h2,h3,h4,h5,h6,p,li,a,button,span,dt,dd,label,figcaption,blockquote";

/**
 * How much visible page text a rectangle would cover, in px², the bot itself
 * excluded. Uses element boxes rather than hit testing, so text inside
 * `pointer-events: none` layers (the Process step labels, captions) counts.
 */
function textUnder(left: number, top: number, width: number, height: number, self: HTMLElement | null): number {
  const right = left + width;
  const bottom = top + height;
  const range = document.createRange();
  let area = 0;
  for (const el of document.querySelectorAll<HTMLElement>(TEXT_SELECTOR)) {
    if (self && self.contains(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.bottom <= top || r.top >= bottom || r.right <= left || r.left >= right) continue;
    const texts = Array.from(el.childNodes).filter((n) => n.nodeType === 3 && (n.textContent ?? "").trim().length > 0);
    if (!texts.length) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.1) continue;
    /* Measure the words' own line boxes, not the element's box: a short
       list item in a wide column shouldn't count its empty space. */
    for (const t of texts) {
      range.selectNodeContents(t);
      for (const q of Array.from(range.getClientRects())) {
        const w = Math.min(right, q.right) - Math.max(left, q.left);
        const h = Math.min(bottom, q.bottom) - Math.max(top, q.top);
        if (w > 0 && h > 0) area += w * h;
      }
    }
  }
  return Math.round(area);
}

/* =========================================================== SPEECH BUBBLE */

function SpeechBubble({
  line,
  awake,
  typedCount,
  typing,
  speaking,
  onDark,
  fixedBottom,
  align,
  width,
  onChip,
  onAsk,
  onFit,
  status,
  booked,
  footer,
}: {
  line: GuideLine;
  awake: boolean;
  typedCount: number;
  typing: boolean;
  speaking: boolean;
  onDark: boolean;
  fixedBottom: boolean;
  align: "center" | "bottom";
  width: number;
  onChip: (target: string) => void;
  onAsk: () => void;
  onFit: () => void;
  status: string;
  booked: boolean;
  footer: React.ReactNode;
}) {
  /* Always to the LEFT of the robot (or the foot of a phone screen in the
     hero), so it never runs off screen or sits on the hero headline. */
  const place = fixedBottom
    ? "pointer-events-auto relative w-full max-w-[min(20rem,calc(100vw-24px))]"
    : cx("absolute right-[calc(100%+0.9rem)]", align === "center" ? "top-1/2 -translate-y-1/2" : "bottom-0");

  return (
    <motion.div
      role="status"
      className={cx(
        place,
        "z-10 rounded-2xl border bg-[var(--bubble-bg)] p-3.5 text-ink backdrop-blur-md shadow-[0_18px_40px_var(--shade)]",
        onDark ? "border-ink/20" : "border-ink/15",
      )}
      style={{
        width: fixedBottom ? undefined : width,
        maxWidth: fixedBottom ? undefined : "calc(100vw - 96px)",
      }}
      initial={{ opacity: 0, x: fixedBottom ? 0 : 14, y: fixedBottom ? 10 : 0 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.22 } }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{
            background: awake ? `linear-gradient(135deg, ${AI.cyan}, ${AI.violet})` : AI.violet,
            opacity: awake ? 1 : 0.5,
          }}
        />
        <span className="t-label min-w-0 truncate whitespace-nowrap text-[0.58rem] text-muted-ink">
          {awake ? (
            <>
              <span className="text-ink">{GUIDE_NAME}</span> · AI Guide
            </>
          ) : (
            `${GUIDE_NAME} is waking up`
          )}
        </span>
        <MiniEq active={speaking || typing} />
        <div className="ml-auto shrink-0">{footer}</div>
      </div>
      {awake ? (
        <p className="mt-1 flex min-w-0 items-center gap-1.5 text-[10.5px] text-muted-ink">
          <span aria-hidden="true" className="relative flex h-1.5 w-1.5 shrink-0">
            {!booked ? <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" /> : null}
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </span>
          <span className="truncate">{booked ? `\u2705 ${status}` : status}</span>
        </p>
      ) : null}

      <p className="sr-only" aria-live="polite">
        {awake ? line.text : ""}
      </p>
      <p
        aria-hidden="true"
        className={cx(
          "mt-1.5 min-h-[2.5em] text-[12.5px] leading-snug tracking-[-0.01em] text-ink",
        )}
      >
        {awake ? line.text.slice(0, typedCount) : <span className="text-muted-ink">zZz…</span>}
        {typing ? (
          <span
            className="ml-0.5 inline-block h-[0.95em] w-[2px] translate-y-[2px] align-baseline"
            style={{ background: `linear-gradient(${AI.cyan}, ${AI.violet})` }}
          />
        ) : null}
      </p>

      {awake && line.id === "hero" ? (
        /* The welcome bubble leads with the fit check, so it's found on load. */
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onFit}
            className="relative whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-[11px] font-medium text-paper shadow-[0_6px_16px_-8px_var(--shade)] transition-transform duration-300 before:absolute before:-inset-y-2.5 before:inset-x-0 before:content-[''] hover:-translate-y-px"
          >
            Check JD / Brief Fit <span aria-hidden="true">{"\u2728"}</span>
          </button>
          <button
            type="button"
            onClick={onAsk}
            className="relative whitespace-nowrap rounded-full border border-ink/15 bg-[var(--chip-bg)] px-3 py-1.5 text-[11px] text-ink transition-colors duration-300 before:absolute before:-inset-y-2.5 before:inset-x-0 before:content-[''] hover:border-accent hover:text-[var(--chip-hover)]"
          >
            Chat / Book Call
          </button>
        </div>
      ) : awake ? (
        <div className="mt-2.5 flex items-center gap-1.5">
          <button
            type="button"
            onClick={onAsk}
            className="relative whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-[11px] font-medium text-paper shadow-[0_6px_16px_-8px_var(--shade)] transition-transform duration-300 before:absolute before:-inset-y-2.5 before:inset-x-0 before:content-[''] hover:-translate-y-px"
          >
            Ask Alix / Book Call <span aria-hidden="true">{"\u2728"}</span>
          </button>
          {/* One secondary jump at most: "Let's talk" is covered by the
              primary button, so only a different destination earns a chip. */}
          {line.chips
            .filter((c) => c.target !== "#contact")
            .slice(0, 1)
            .map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={() => onChip(c.target)}
                className="relative whitespace-nowrap rounded-full border border-ink/15 bg-[var(--chip-bg)] px-3 py-1.5 text-[11px] text-ink transition-colors duration-300 before:absolute before:-inset-y-2.5 before:inset-x-0 before:content-[''] hover:border-accent hover:text-[var(--chip-hover)]"
              >
                {c.label}
              </button>
            ))}
        </div>
      ) : null}
    </motion.div>
  );
}

function MiniEq({ active }: { active: boolean }) {
  return (
    <span aria-hidden="true" className="flex h-2.5 items-end gap-[2px]">
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.span
          key={i}
          className="block w-[2px] origin-bottom rounded-full"
          style={{ height: "100%", background: `linear-gradient(${AI.cyan}, ${AI.violet})` }}
          animate={active ? { scaleY: [0.3, 1, 0.45, 0.85, 0.3] } : { scaleY: 0.3 }}
          transition={active ? { duration: 0.9, repeat: Infinity, delay: i * 0.1, ease: "easeInOut" } : { duration: 0.3 }}
        />
      ))}
    </span>
  );
}

/* ============================================================ CONTROL PILL */

function ControlPill({
  supported,
  muted,
  paused,
  onMute,
  onPause,
  onMinimize,
}: {
  supported: boolean;
  muted: boolean;
  paused: boolean;
  onMute: () => void;
  onPause: () => void;
  onMinimize: () => void;
}) {
  const btn =
    "relative flex h-6 w-6 items-center justify-center rounded-full text-paper/80 before:absolute before:-inset-2 before:content-[''] transition-colors duration-200 hover:bg-paper/15 hover:text-paper";
  return (
    <div className="flex flex-row-reverse items-center gap-1.5">
      <div className="flex h-7 items-center gap-0.5 rounded-full bg-ink px-0.5 shadow-[0_10px_24px_-10px_var(--shade)]">
        {supported ? (
          <button type="button" onClick={onMute} aria-label={muted ? "Unmute voice" : "Mute voice"} className={btn}>
            {muted ? <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-accent/40" /> : null}
            <SpeakerIcon muted={muted} />
          </button>
        ) : null}
        <button type="button" onClick={onPause} aria-label={paused ? "Resume guide" : "Pause guide"} className={btn}>
          {paused ? <PlayIcon /> : <PauseIcon />}
        </button>
        <button type="button" onClick={onMinimize} aria-label="Minimize guide" className={btn}>
          <MinimizeIcon />
        </button>
      </div>
    </div>
  );
}

const icon = {
  width: 14,
  height: 14,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg {...icon} aria-hidden="true" className="relative">
      <path d="M11 5 6 9H3v6h3l5 4z" />
      {muted ? (
        <>
          <path d="m16 9 5 5" />
          <path d="m21 9-5 5" />
        </>
      ) : (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 5.5a9 9 0 0 1 0 13" />
        </>
      )}
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg {...icon} aria-hidden="true">
      <path d="M9 5v14" />
      <path d="M15 5v14" />
    </svg>
  );
}
function PlayIcon() {
  return (
    <svg {...icon} aria-hidden="true">
      <path d="M7 5v14l11-7z" fill="currentColor" />
    </svg>
  );
}
function MinimizeIcon() {
  return (
    <svg {...icon} aria-hidden="true">
      <path d="M6 12h12" />
    </svg>
  );
}

/* =================================================================== ROBOT */

/**
 * Alix's head on its own: the face of every floating trigger (the minimised
 * badge, the subpage launcher, the chat avatar). The brand emblem is for the
 * header and favicon; the robot is the character.
 */
export function AlixHead({ className = "h-9 w-9" }: { className?: string }) {
  const id = useSvgId("aigm");
  return (
    <svg viewBox="40 8 140 128" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}visor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#232a3d" />
          <stop offset="1" stopColor="#0b0e15" />
        </linearGradient>
      </defs>
      <line x1="110" y1="38" x2="110" y2="20" stroke="#cfc9bd" strokeWidth="4" strokeLinecap="round" />
      <circle cx="110" cy="15" r="6.5" fill="#f34e32" />
      <rect x="50" y="36" width="120" height="96" rx="36" fill="#ffffff" stroke="#d8d2c6" strokeWidth="2" />
      <rect x="62" y="54" width="96" height="56" rx="25" fill={`url(#${id}visor)`} />
      <ellipse cx="92" cy="82" rx="6.5" ry="8" fill="#5fe6ff" />
      <ellipse cx="128" cy="82" rx="6.5" ry="8" fill="#5fe6ff" />
    </svg>
  );
}

function useSvgId(prefix: string) {
  return `${prefix}${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
}

function Robot({
  pose,
  awake,
  speaking,
  paused,
  reduce,
  onDark,
  rootRef,
}: {
  pose: GuidePose;
  awake: boolean;
  speaking: boolean;
  paused: boolean;
  reduce: boolean;
  onDark: boolean;
  rootRef: React.RefObject<HTMLDivElement | null>;
}) {
  const id = useSvgId("aig");
  const still = paused || reduce;
  const p = awake ? (POSES[pose] ?? POSES.rest) : POSES.sleep;
  const talking = speaking && awake && !paused;

  /* Eyes follow the cursor, springed, inside the visor. */
  const eyeX = useSpring(0, { stiffness: 160, damping: 18 });
  const eyeY = useSpring(0, { stiffness: 160, damping: 18 });
  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      const r = rootRef.current?.getBoundingClientRect();
      if (!r) return;
      const hx = r.left + r.width / 2;
      const hy = r.top + r.width * 0.36;
      const dx = e.clientX - hx;
      const dy = e.clientY - hy;
      const d = Math.max(1, Math.hypot(dx, dy));
      const k = Math.min(1, d / 260);
      eyeX.set((dx / d) * 7 * k);
      eyeY.set((dy / d) * 4.5 * k);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, eyeX, eyeY, rootRef]);

  /* Natural blinking at irregular intervals (awake only). */
  const [blink, setBlink] = useState(false);
  useEffect(() => {
    if (still || !awake) return;
    let t: number;
    let inner: number;
    const loop = () => {
      t = window.setTimeout(() => {
        setBlink(true);
        inner = window.setTimeout(() => setBlink(false), 130);
        loop();
      }, 2400 + Math.random() * 2800);
    };
    loop();
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(inner);
    };
  }, [still, awake]);

  const arm = (v: number | number[]) => {
    if (Array.isArray(v)) {
      return still
        ? { animate: { rotate: v[0] }, transition: { duration: 0.6 } }
        : { animate: { rotate: v }, transition: { duration: 1.25, repeat: Infinity, ease: "easeInOut" as const } };
    }
    return { animate: { rotate: v }, transition: { type: "spring" as const, stiffness: 120, damping: 14 } };
  };

  const shadow = onDark
    ? "drop-shadow(0 18px 26px rgba(0,0,0,0.6)) drop-shadow(0 2px 3px rgba(0,0,0,0.45))"
    : "drop-shadow(0 16px 22px rgba(16,16,16,0.2)) drop-shadow(0 2px 2px rgba(16,16,16,0.12))";

  const leftStatic = Array.isArray(p.left) ? p.left[0] : p.left;
  const rightStatic = Array.isArray(p.right) ? p.right[0] : p.right;

  return (
    <div className="relative w-full" style={{ aspectRatio: `${BASE_W} / ${BASE_H}` }}>
      {/* ---- the AI aura: breathing multi colour light behind the robot ---- */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[22%] rounded-full"
        style={{
          background: `radial-gradient(circle at 32% 34%, ${AI.cyan} 0, transparent 52%),
            radial-gradient(circle at 70% 38%, ${AI.violet} 0, transparent 50%),
            radial-gradient(circle at 46% 70%, ${AI.blue} 0, transparent 52%),
            radial-gradient(circle at 66% 66%, ${AI.magenta} 0, transparent 40%)`,
          filter: "blur(22px)",
        }}
        initial={false}
        animate={
          !awake
            ? { opacity: 0.18, scale: 0.86 }
            : still
              ? { opacity: 0.55, scale: 1 }
              : { opacity: talking ? [0.55, 0.9, 0.55] : [0.38, 0.66, 0.38], scale: [0.94, 1.06, 0.94] }
        }
        transition={!awake || still ? { duration: 0.8 } : { duration: talking ? 1.8 : 3.6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden="true"
        className="aura-blend pointer-events-none absolute -inset-[8%] rounded-full"
        style={{
          background: `conic-gradient(from 0deg, ${AI.cyan}, ${AI.blue}, ${AI.violet}, ${AI.magenta}, ${AI.cyan})`,
          filter: "blur(28px)",
        }}
        initial={false}
        animate={awake && !still ? { rotate: 360, opacity: 0.42 } : { rotate: 0, opacity: awake ? 0.36 : 0.1 }}
        transition={awake && !still ? { duration: 14, repeat: Infinity, ease: "linear" } : { duration: 0.8 }}
      />

      {/* ---- sleeping zZz ---- */}
      <AnimatePresence>
        {!awake ? (
          <motion.div
            key="zzz"
            aria-hidden="true"
            className="pointer-events-none absolute right-[4%] top-[-6%] h-[40%] w-[34%]"
            exit={{ opacity: 0, scale: 1.6, transition: { duration: 0.28 } }}
          >
            {["z", "Z", "z"].map((ch, i) => (
              <motion.span
                key={i}
                className="absolute bottom-0 font-semibold"
                style={{
                  left: `${i * 28}%`,
                  fontSize: `${0.75 + i * 0.25}em`,
                  color: AI.violet,
                  textShadow: `0 0 8px ${AI.violet}66`,
                }}
                initial={{ opacity: 0, y: 0 }}
                animate={reduce ? { opacity: 0.8, y: -10 - i * 8 } : { opacity: [0, 0.95, 0], y: [0, -26 - i * 6], x: [0, 4, -2] }}
                transition={reduce ? { duration: 0.3 } : { duration: 1.5, repeat: Infinity, delay: i * 0.3, ease: "easeOut" }}
              >
                {ch}
              </motion.span>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <svg
        viewBox={`0 0 ${BASE_W} ${BASE_H}`}
        className="absolute inset-0 h-full w-full overflow-visible"
        style={{ filter: shadow, transition: "filter 400ms ease" }}
        aria-hidden="true"
      >
        <defs>
          {/* matte pearl */}
          <linearGradient id={`${id}pearl`} x1="0.1" y1="0" x2="0.6" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.55" stopColor="#f1efea" />
            <stop offset="1" stopColor="#dedad2" />
          </linearGradient>
          {/* brushed titanium */}
          <linearGradient id={`${id}ti`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#d9dce2" />
            <stop offset="0.45" stopColor="#a6abb5" />
            <stop offset="0.7" stopColor="#c9ccd3" />
            <stop offset="1" stopColor="#868b95" />
          </linearGradient>
          {/* smoked glass OLED visor */}
          <linearGradient id={`${id}visor`} x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor="#1d2338" />
            <stop offset="0.6" stopColor="#0c0f1a" />
            <stop offset="1" stopColor="#05070d" />
          </linearGradient>
          <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={AI.cyan} />
            <stop offset="0.5" stopColor={AI.blue} />
            <stop offset="1" stopColor={AI.violet} />
          </linearGradient>
          <linearGradient id={`${id}eye`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c9fbff" />
            <stop offset="0.45" stopColor={AI.cyan} />
            <stop offset="1" stopColor={AI.violet} />
          </linearGradient>
          <linearGradient id={`${id}eq`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={AI.violet} />
            <stop offset="0.6" stopColor={AI.blue} />
            <stop offset="1" stopColor={AI.cyan} />
          </linearGradient>
          <radialGradient id={`${id}core`} cx="0.42" cy="0.38" r="0.7">
            <stop offset="0" stopColor="#e9fdff" />
            <stop offset="0.3" stopColor={AI.cyan} />
            <stop offset="0.62" stopColor={AI.blue} />
            <stop offset="0.85" stopColor={AI.violet} />
            <stop offset="1" stopColor={AI.magenta} />
          </radialGradient>
          <radialGradient id={`${id}sleepcore`} cx="0.5" cy="0.5" r="0.6">
            <stop offset="0" stopColor="#d9ccff" />
            <stop offset="1" stopColor="#6d55c9" />
          </radialGradient>
          <filter id={`${id}glow`} x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="3.4" />
          </filter>
          {/* The die cut: dilate the silhouette 4 units, fill white beneath. */}
          <filter id={`${id}sticker`} x="-25%" y="-25%" width="150%" height="150%">
            <feMorphology in="SourceAlpha" operator="dilate" radius="4" result="grown" />
            <feFlood floodColor="#ffffff" />
            <feComposite in2="grown" operator="in" result="contour" />
            <feMerge>
              <feMergeNode in="contour" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* floor shadow */}
        <motion.ellipse
          cx="110"
          cy="240"
          rx="42"
          ry="5.5"
          style={{ fill: "var(--shade)" }}
          animate={still || !awake ? { scaleX: 1 } : { scaleX: [1, 0.84, 1] }}
          transition={still || !awake ? { duration: 0.3 } : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* wake bounce (once), then the idle float */}
        <motion.g
          initial={false}
          animate={awake && !reduce ? { y: [6, -16, 0], scale: [0.97, 1.04, 1] } : { y: awake ? 0 : 6, scale: 0.97 }}
          transition={{ duration: 0.75, ease: [0.34, 1.56, 0.64, 1] }}
          style={{ originX: 0.5, originY: 1 }}
        >
          <motion.g
            filter={`url(#${id}sticker)`}
            animate={still || !awake ? { y: 0 } : { y: [0, -5, 0] }}
            transition={still || !awake ? { duration: 0.4 } : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          >
            {/* ---- floating arms ---- */}
            <g transform="translate(50 146)">
              <motion.g initial={false} {...arm(p.left)}>
                <rect x="-34" y="-74" width="68" height="148" fill="transparent" />
                <circle cx="0" cy="0" r="7" fill={`url(#${id}ti)`} />
                <rect x="-8" y="7" width="16" height="36" rx="8" fill={`url(#${id}pearl)`} stroke="#d6d2c9" strokeWidth="1" />
                <rect x="-8" y="30" width="16" height="4" fill={`url(#${id}ti)`} opacity="0.9" />
                <circle cx="0" cy="50" r="10" fill={`url(#${id}pearl)`} stroke="#d6d2c9" strokeWidth="1" />
                <circle cx="0" cy="50" r="3.2" fill={awake ? AI.cyan : "#8f84b8"} opacity={awake ? 0.85 : 0.5} />
                {pose === "think" && awake ? (
                  <g transform={`rotate(${-leftStatic} 0 60)`}>
                    <rect x="-8" y="53" width="16" height="16" rx="3.5" fill="#f34e32" />
                    <rect x="-9" y="50.5" width="18" height="4" rx="2" fill="#101010" />
                    <path d="M8 57 q6 0 6 5 t-6 5" fill="none" stroke="#f34e32" strokeWidth="2.4" />
                  </g>
                ) : null}
              </motion.g>
            </g>
            <g transform="translate(170 146)">
              <motion.g initial={false} {...arm(p.right)}>
                <rect x="-34" y="-74" width="68" height="148" fill="transparent" />
                <circle cx="0" cy="0" r="7" fill={`url(#${id}ti)`} />
                <rect x="-8" y="7" width="16" height="36" rx="8" fill={`url(#${id}pearl)`} stroke="#d6d2c9" strokeWidth="1" />
                <rect x="-8" y="30" width="16" height="4" fill={`url(#${id}ti)`} opacity="0.9" />
                <circle cx="0" cy="50" r="10" fill={`url(#${id}pearl)`} stroke="#d6d2c9" strokeWidth="1" />
                <circle cx="0" cy="50" r="3.2" fill={awake ? AI.violet : "#8f84b8"} opacity={awake ? 0.85 : 0.5} />
                {pose === "badge" && awake ? (
                  <g transform={`rotate(${-rightStatic} 0 60)`}>
                    <rect x="-17" y="51" width="34" height="20" rx="6" fill={`url(#${id}rim)`} />
                    <text x="0" y="65.5" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff" fontFamily="ui-monospace, monospace">
                      {"</>"}
                    </text>
                  </g>
                ) : null}
              </motion.g>
            </g>

            {/* ---- torso ---- */}
            <rect x="99" y="124" width="22" height="14" rx="5" fill={`url(#${id}ti)`} />
            <path
              d="M72 150 q0 -14 16 -14 h44 q16 0 16 14 v42 q0 30 -38 30 q-38 0 -38 -30 z"
              fill={`url(#${id}pearl)`}
              stroke="#d6d2c9"
              strokeWidth="1.2"
            />
            <path d="M82 146 q28 -8 56 0" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
            <rect x="80" y="205" width="60" height="5" rx="2.5" fill={`url(#${id}ti)`} opacity="0.85" />

            {/* chest core: the AI gradient, breathing */}
            <circle cx="110" cy="164" r="16" fill="none" stroke={`url(#${id}ti)`} strokeWidth="3" />
            <motion.circle
              cx="110"
              cy="164"
              r="16"
              fill={awake ? AI.cyan : AI.violet}
              filter={`url(#${id}glow)`}
              initial={false}
              animate={awake && !still ? { opacity: talking ? [0.5, 0.95, 0.5] : [0.35, 0.65, 0.35] } : { opacity: awake ? 0.5 : 0.2 }}
              transition={awake && !still ? { duration: talking ? 1.1 : 2.6, repeat: Infinity } : { duration: 0.6 }}
            />
            <motion.circle
              cx="110"
              cy="164"
              r="11.5"
              fill={awake ? `url(#${id}core)` : `url(#${id}sleepcore)`}
              style={{ originX: 0.5, originY: 0.5 }}
              initial={false}
              animate={awake && !still ? { scale: [1, 1.08, 1], opacity: 1 } : { scale: 1, opacity: awake ? 1 : 0.55 }}
              transition={awake && !still ? { duration: 2.6, repeat: Infinity, ease: "easeInOut" } : { duration: 0.6 }}
            />

            {/* 5 bar equalizer */}
            <rect x="89" y="184" width="42" height="22" rx="7" fill={`url(#${id}visor)`} />
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.rect
                key={i}
                x={95 + i * 6.5}
                y="188"
                width="4"
                height="14"
                rx="2"
                fill={`url(#${id}eq)`}
                style={{ originY: 1 }}
                initial={false}
                animate={talking ? { scaleY: [0.25, 1, 0.4, 0.85, 0.25] } : { scaleY: awake ? 0.22 : 0.12 }}
                transition={talking ? { duration: 0.8, repeat: Infinity, delay: i * 0.09, ease: "easeInOut" } : { duration: 0.3 }}
              />
            ))}

            {/* ---- head ---- */}
            <motion.g
              initial={false}
              animate={{ rotate: still && awake ? 0 : p.tilt, y: awake ? 0 : 4 }}
              transition={{ type: "spring", stiffness: 110, damping: 11 }}
            >
              {/* antenna */}
              <line x1="110" y1="34" x2="110" y2="17" stroke={`url(#${id}ti)`} strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="110" cy="13" r="9" fill={awake ? AI.cyan : AI.violet} opacity="0.35" filter={`url(#${id}glow)`} />
              <motion.circle
                cx="110"
                cy="13"
                r="5.5"
                fill={awake ? `url(#${id}core)` : `url(#${id}sleepcore)`}
                initial={false}
                animate={awake && !still ? { opacity: [1, 0.6, 1] } : { opacity: awake ? 1 : 0.6 }}
                transition={awake && !still ? { duration: 1.6, repeat: Infinity } : { duration: 0.3 }}
              />
              {/* ear nodes */}
              <rect x="37" y="66" width="15" height="34" rx="7.5" fill={`url(#${id}ti)`} />
              <rect x="168" y="66" width="15" height="34" rx="7.5" fill={`url(#${id}ti)`} />
              <circle cx="44.5" cy="83" r="3.4" fill={awake ? AI.cyan : "#8f84b8"} />
              <circle cx="175.5" cy="83" r="3.4" fill={awake ? AI.violet : "#8f84b8"} />
              {/* shell */}
              <rect x="50" y="32" width="120" height="94" rx="40" fill={`url(#${id}pearl)`} stroke="#d6d2c9" strokeWidth="1.2" />
              <path d="M70 44 q40 -12 80 0" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
              {/* visor */}
              <rect x="61" y="50" width="98" height="58" rx="27" fill={`url(#${id}visor)`} />
              <rect
                x="61.8"
                y="50.8"
                width="96.4"
                height="56.4"
                rx="26.2"
                fill="none"
                stroke={awake ? `url(#${id}rim)` : "#3d3566"}
                strokeWidth="1.4"
                opacity={awake ? 0.75 : 0.5}
              />
              <path d="M72 60 q22 -8 46 -4" fill="none" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" opacity="0.2" />

              {awake ? (
                <>
                  {/* eyes: track the cursor, blink */}
                  <motion.g style={{ x: eyeX, y: eyeY }}>
                    {[92, 128].map((ex) => (
                      <motion.g
                        key={ex}
                        style={{ originY: 0.5 }}
                        initial={{ scaleY: 0.1 }}
                        animate={{ scaleY: blink ? 0.12 : 1 }}
                        transition={{ duration: blink ? 0.07 : 0.22 }}
                      >
                        <ellipse cx={ex} cy="79" rx="10" ry="11" fill={AI.cyan} opacity="0.45" filter={`url(#${id}glow)`} />
                        <ellipse cx={ex} cy="79" rx="6.5" ry="8.5" fill={`url(#${id}eye)`} />
                        <circle cx={ex + 2} cy="75.5" r="1.8" fill="#ffffff" opacity="0.9" />
                      </motion.g>
                    ))}
                  </motion.g>
                  {/* visor smile while talking */}
                  <motion.path
                    d="M100 97 q10 7 20 0"
                    fill="none"
                    stroke={`url(#${id}rim)`}
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    style={{ originX: 0.5 }}
                    animate={{ opacity: talking ? 1 : 0.35, scaleX: talking ? [1, 0.82, 1] : 0.8 }}
                    transition={talking ? { duration: 0.5, repeat: Infinity } : { duration: 0.3 }}
                  />
                </>
              ) : (
                /* asleep: closed curved eyes */
                <g stroke="#8f84b8" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.85">
                  <path d="M84 80 q8 7 16 0" />
                  <path d="M120 80 q8 7 16 0" />
                </g>
              )}
            </motion.g>
          </motion.g>
        </motion.g>
      </svg>

      {/* tiny collage tape accent */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-[6%] top-[46%] h-[7%] w-[22%] -rotate-[26deg] opacity-85"
        style={{
          background: "linear-gradient(90deg, rgba(49,87,255,0.85), rgba(49,87,255,0.65))",
          clipPath: "polygon(4% 0, 100% 6%, 96% 100%, 0 92%, 3% 50%)",
        }}
      />
    </div>
  );
}
