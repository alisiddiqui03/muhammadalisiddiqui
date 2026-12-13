"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { PortfolioProject } from "@/data/projects";

/* ==========================================================================
   AI GUIDE: shared state for the robot companion.

   Sections report themselves through an IntersectionObserver that lives in
   the bot; the Work list reports hovered projects through `hoverProject` /
   `leaveProjects`. The bot reads `activeSection` and `projectFocus` and
   turns them into a pose and one or two sentences.

   Every line here is written without dash characters, per the site's house
   style, and every project pitch is assembled strictly from that project's
   real fields.
   ========================================================================== */

/** The guide's name: "Ali" plus x for AI. Change it here and everywhere follows. */
export const GUIDE_NAME = "Alix";

export type GuideSection =
  | "hero"
  | "work"
  | "about"
  | "experience"
  | "skills"
  | "process"
  | "proof"
  | "faq"
  | "contact";

export type GuidePose = "wave" | "beckon" | "think" | "present" | "badge" | "point";

export type GuideChip = { label: string; target: string };

export type GuideLine = {
  /** Stable id, so the typewriter and voice restart only on real changes. */
  id: string;
  text: string;
  pose: GuidePose;
  chips: GuideChip[];
};

const WORK: GuideChip = { label: "Work ↓", target: "#work" };
const WORK_UP: GuideChip = { label: "Work ↑", target: "#work" };
const STACK: GuideChip = { label: "Skills ↓", target: "#skills" };
const TALK: GuideChip = { label: "Let's Talk ↗", target: "#contact" };

export const SECTION_LINES: Record<GuideSection, GuideLine> = {
  hero: {
    id: "hero",
    text: `Hi, I'm ${GUIDE_NAME}! Ask about Ali's production builds, paste a JD or brief for a fit check, or book a call.`,
    pose: "wave",
    chips: [WORK, TALK],
  },
  work: {
    id: "work",
    text: "Hover or tap any project and I'll break down what Ali built.",
    pose: "beckon",
    chips: [STACK, TALK],
  },
  about: {
    id: "about",
    text: "Ali is a Full Stack & AI Developer shipping fast, production ready products.",
    pose: "think",
    chips: [STACK, TALK],
  },
  experience: {
    id: "experience",
    text: "Mobile apps, AI automation and CRMs: Ali's hands on track record.",
    pose: "present",
    chips: [STACK, TALK],
  },
  skills: {
    id: "skills",
    text: "Flutter, Next.js, AI integrations and commerce, built for real world impact.",
    pose: "badge",
    chips: [WORK_UP, TALK],
  },
  /* The Process section speaks per step; this is its entry line (step 01). */
  process: {
    id: "process:0",
    text: "It starts with clarity: your goals and scope, mapped before any code.",
    pose: "present",
    chips: [TALK],
  },
  proof: {
    id: "proof",
    text: "Real proof: a client's video review, brand reactions and shipped apps. Unmute the video to hear it.",
    pose: "present",
    chips: [TALK],
  },
  faq: {
    id: "faq",
    text: "Questions about the stack or the process? The answers are right here.",
    pose: "point",
    chips: [TALK],
  },
  contact: {
    id: "contact",
    text: "Ready to start? Tap 'Start a project' or message Ali directly.",
    pose: "point",
    chips: [WORK_UP],
  },
};

/** One line per Process step: 01 Talk, 02 Think, 03 Design, 04 Build, 05 Ship. */
export const PROCESS_LINES: GuideLine[] = [
  SECTION_LINES.process,
  {
    id: "process:1",
    text: "Next, architecture: wireframes, user flows and technical planning.",
    pose: "think",
    chips: [TALK],
  },
  {
    id: "process:2",
    text: "Custom UI crafted from scratch: real content, no generic templates.",
    pose: "point",
    chips: [TALK],
  },
  {
    id: "process:3",
    text: "The build: clean frontend, solid backend and seamless AI integrations.",
    pose: "badge",
    chips: [TALK],
  },
  {
    id: "process:4",
    text: "Tested, deployed and handed over, ready to run with confidence.",
    pose: "wave",
    chips: [TALK],
  },
];

/** "React, Vite and Node.js" */
function listJoin(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** What the project's primary link says about where it lives. Facts only. */
function whereItLives(p: PortfolioProject): string | null {
  switch (p.linkKind) {
    case "play store / app store":
      return "It's live on Google Play and the App Store.";
    case "play store":
      return "It's live on Google Play.";
    case "app store":
      return "It's live on the App Store.";
    case "live":
      return "The live site opens right from the preview.";
    case "github":
      return "The code is on GitHub.";
    default:
      return null;
  }
}

/**
 * One or two sentences, built only from the project's own fields:
 * its name, its summary, then its stack (or where it lives).
 */
export function pitchFor(p: PortfolioProject): GuideLine {
  const summary = (p.summary ?? p.category ?? "").trim().replace(/\.$/, "");
  const lead = summary
    ? `${p.name}: ${summary.charAt(0).toLowerCase()}${summary.slice(1)}.`
    : `${p.name}${p.category ? `, ${p.category.toLowerCase()}` : ""}.`;
  const tech = p.tech?.filter(Boolean) ?? [];
  /* Keep the bubble to about two lines: a long summary stands alone. */
  const short = lead.split(/\s+/).length <= 12;
  const second = !short ? null : tech.length ? `Built with ${listJoin(tech.slice(0, 3))}.` : whereItLives(p);
  return {
    id: `project:${p.slug}`,
    text: second ? `${lead} ${second}` : lead,
    pose: "point",
    chips: [TALK],
  };
}

type GuideApi = {
  activeSection: GuideSection;
  setActiveSection: (s: GuideSection) => void;
  /** The Process section's current step (0 to 4), reported by the section. */
  processStep: number;
  setProcessStep: (i: number) => void;
  /** The project currently pitched, after debounce; null otherwise. */
  projectFocus: PortfolioProject | null;
  hoverProject: (p: PortfolioProject) => void;
  leaveProjects: () => void;
  /** The hero's slot element: the bot measures it to sit in the hero. */
  heroSlot: HTMLElement | null;
  registerHeroSlot: (el: HTMLElement | null) => void;
  /** The two way chat drawer. */
  chatOpen: boolean;
  /** Open the drawer, optionally on a tab and/or starting a flow (book, estimate, best work). */
  openChat: (start?: ChatStart) => void;
  /** Which drawer tab is showing. */
  chatTab: ChatTab;
  setChatTab: (t: ChatTab) => void;
  /** A brief waiting for the Fit tab; the id changes with every request. */
  fitPrefill: { id: number; text: string } | null;
  closeChat: () => void;
  /** A start request the drawer consumes once (id changes per request). */
  chatStart: (ChatStart & { id: number }) | null;
  /** A call was booked this session: the status line says so. */
  consultationBooked: boolean;
  markBooked: () => void;
  /** A page video is playing with sound (the Proof Wall testimonial). While
      true, Alix stays silent so two audio streams never overlap. */
  mediaAudible: boolean;
  setMediaAudible: (v: boolean) => void;
};

export type ChatTab = "chat" | "fit";
/** `brief` prefills the Fit / Brief Check text box (from solution and case study pages). */
export type ChatStart = { intent?: "book" | "estimate" | "best-work"; text?: string; tab?: ChatTab; brief?: string };

const BOOKED_KEY = "alix:booked";

const Ctx = createContext<GuideApi | null>(null);

/** Hover delay before a project is pitched, and before the list prompt returns. */
const HOVER_DEBOUNCE = 180;
const LEAVE_DELAY = 600;

export function AiGuideProvider({ children }: { children: React.ReactNode }) {
  const [activeSection, setActiveSection] = useState<GuideSection>("hero");
  const [processStep, setProcessStepState] = useState(0);
  const [mediaAudible, setMediaAudible] = useState(false);
  const setProcessStep = useCallback((i: number) => {
    setProcessStepState((prev) => (prev === i ? prev : Math.max(0, Math.min(PROCESS_LINES.length - 1, i))));
  }, []);
  const [projectFocus, setProjectFocus] = useState<PortfolioProject | null>(null);
  const [heroSlot, setHeroSlot] = useState<HTMLElement | null>(null);
  const hoverTimer = useRef<number | null>(null);
  const leaveTimer = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    if (leaveTimer.current) window.clearTimeout(leaveTimer.current);
    hoverTimer.current = null;
    leaveTimer.current = null;
  }, []);

  const hoverProject = useCallback(
    (p: PortfolioProject) => {
      clearTimers();
      hoverTimer.current = window.setTimeout(() => setProjectFocus(p), HOVER_DEBOUNCE);
    },
    [clearTimers],
  );

  const leaveProjects = useCallback(() => {
    clearTimers();
    leaveTimer.current = window.setTimeout(() => setProjectFocus(null), LEAVE_DELAY);
  }, [clearTimers]);

  const registerHeroSlot = useCallback((el: HTMLElement | null) => setHeroSlot(el), []);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatStart, setChatStart] = useState<GuideApi["chatStart"]>(null);
  const startId = useRef(0);
  const [chatTab, setChatTab] = useState<ChatTab>("chat");
  const [fitPrefill, setFitPrefill] = useState<{ id: number; text: string } | null>(null);
  const openChat = useCallback((start?: ChatStart) => {
    if (start?.tab) setChatTab(start.tab);
    if (start?.brief) {
      setChatTab("fit");
      setFitPrefill({ id: ++startId.current, text: start.brief });
    }
    if (start?.intent || start?.text) {
      setChatTab("chat");
      setChatStart({ ...start, id: ++startId.current });
    }
    setChatOpen(true);
  }, []);
  const closeChat = useCallback(() => setChatOpen(false), []);
  const [consultationBooked, setBooked] = useState(() => {
    try {
      return typeof window !== "undefined" && window.sessionStorage.getItem(BOOKED_KEY) === "1";
    } catch {
      return false;
    }
  });
  const markBooked = useCallback(() => {
    setBooked(true);
    try {
      window.sessionStorage.setItem(BOOKED_KEY, "1");
    } catch {
      /* storage unavailable: lasts until reload */
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const api = useMemo<GuideApi>(
    () => ({
      activeSection,
      setActiveSection,
      processStep,
      setProcessStep,
      projectFocus,
      hoverProject,
      leaveProjects,
      heroSlot,
      registerHeroSlot,
      chatOpen,
      openChat,
      chatTab,
      setChatTab,
      fitPrefill,
      closeChat,
      chatStart,
      consultationBooked,
      markBooked,
      mediaAudible,
      setMediaAudible,
    }),
    [
      activeSection,
      processStep,
      setProcessStep,
      projectFocus,
      hoverProject,
      leaveProjects,
      heroSlot,
      registerHeroSlot,
      chatOpen,
      openChat,
      chatTab,
      fitPrefill,
      closeChat,
      chatStart,
      consultationBooked,
      markBooked,
      mediaAudible,
    ],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useAiGuide(): GuideApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAiGuide must be used inside <AiGuideProvider>");
  return ctx;
}

/** For components that may render outside the provider (no-op fallback). */
export function useAiGuideOptional(): GuideApi | null {
  return useContext(Ctx);
}

/**
 * The line to show right now: a hovered project wins, then the Process
 * section's current step, then the section's own line.
 */
export function currentLine(
  section: GuideSection,
  processStep: number,
  projectFocus: PortfolioProject | null,
): GuideLine {
  if (projectFocus) return pitchFor(projectFocus);
  if (section === "process") return PROCESS_LINES[processStep] ?? SECTION_LINES.process;
  return SECTION_LINES[section];
}
