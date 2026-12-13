"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { GUIDE_NAME, useAiGuide } from "@/context/AiGuideContext";
import { siteConfig } from "@/lib/site";
import { cx } from "@/lib/utils";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";
import { AlixHead, pickVoice, speakable } from "@/components/AiGuideBot";
import { AlixFitPanel } from "@/components/AlixFitPanel";
import {
  EMPTY_STATE,
  type AlixRequest,
  type AlixResponse,
  type ChatMessage,
  type ChatState,
  type Confirmation,
  type ScopeCard,
  type Slot,
  type TimeWindow,
} from "@/lib/alix/types";

/* ==========================================================================
   Alix, two way. A dark glass drawer anchored bottom right: chat grounded in
   the portfolio (/api/alix), a scope estimator card, a slot picker and a
   booking flow that ends in /api/book-meeting with a confirmed receipt.

   It never touches the scroll guide: while open, the floating bot hides and
   its narration pauses; closing hands everything back as it was.
   ========================================================================== */

const STORE_KEY = "alix:chat:v1";
const AI = { cyan: "#06B6D4", blue: "#3B82F6", violet: "#8B5CF6", magenta: "#EC4899" };

const GREETING: ChatMessage = {
  id: "hello",
  role: "assistant",
  text: `Hi, I'm ${GUIDE_NAME}, Ali's AI guide! Ali builds mobile apps, web platforms, CRMs and AI agents that run in production, like Quantiva HQ and TezTar. Ask me anything about his work or tech in general, share a project idea, or I can book you a call with him.`,
};

const STARTERS = [
  { label: "\u{1F4C5} Book a Meeting with Ali", intent: "book" as const },
  { label: "⚡ Estimate My Project", intent: "estimate" as const },
  { label: "\u{1F680} Show Ali's Best Work", intent: "best-work" as const },
];

type Stored = { messages: ChatMessage[]; state: ChatState };

function load(): Stored {
  if (typeof window === "undefined") return { messages: [GREETING], state: EMPTY_STATE };
  try {
    const raw = window.sessionStorage.getItem(STORE_KEY);
    if (raw) {
      const s = JSON.parse(raw) as Stored;
      if (Array.isArray(s.messages) && s.messages.length) return { messages: s.messages, state: s.state ?? EMPTY_STATE };
    }
  } catch {
    /* fall through to a fresh chat */
  }
  return { messages: [GREETING], state: EMPTY_STATE };
}

const uid = () => Math.random().toString(36).slice(2, 10);

/* ------------------------------------------------- speech recognition */

type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}
const NEVER = () => () => {};
const useClientValue = <T,>(get: () => T, server: T) => useSyncExternalStore(NEVER, get, () => server);

/* ================================================================ DRAWER */

export function AlixChatDrawer() {
  const { chatOpen, closeChat, chatStart, consultationBooked, markBooked } = useAiGuide();
  const reduce = useSafeReducedMotion();
  const [{ messages, state }, setChat] = useState<Stored>(load);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  /* The tab lives in the guide context so outside triggers (the welcome
     bubble, the hero pill) can open the drawer straight onto Fit. */
  const { chatTab: tab, setChatTab: setTab, fitPrefill, mediaAudible } = useAiGuide();
  const mediaRef = useRef(mediaAudible);
  useEffect(() => {
    mediaRef.current = mediaAudible;
    /* The testimonial was unmuted while a reply was being read: stop it. */
    if (mediaAudible && typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, [mediaAudible]);
  const router = useRouter();
  const [voiceReply, setVoiceReply] = useState(false);
  const [listening, setListening] = useState(false);
  const canListen = useClientValue(() => recognitionCtor() !== null, false);
  const canSpeak = useClientValue(() => "speechSynthesis" in window, false);

  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recRef = useRef<Recognition | null>(null);
  const chatRef = useRef<Stored>({ messages, state });
  const voiceRef = useRef(voiceReply);
  const lastStart = useRef<number | null>(null);

  useEffect(() => {
    chatRef.current = { messages, state };
    try {
      window.sessionStorage.setItem(STORE_KEY, JSON.stringify({ messages: messages.slice(-40), state }));
    } catch {
      /* storage full or unavailable */
    }
  }, [messages, state]);
  useEffect(() => {
    voiceRef.current = voiceReply;
    if (!voiceReply && typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, [voiceReply]);

  /* Keep the newest message in view. */
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [messages, busy, chatOpen, reduce]);

  const speak = useCallback((text: string) => {
    if (!voiceRef.current || mediaRef.current || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(speakable(text));
    const v = pickVoice(synth.getVoices());
    if (v) u.voice = v;
    u.rate = 1.02;
    synth.speak(u);
  }, []);

  const push = useCallback((m: ChatMessage, nextState?: ChatState) => {
    setChat((c) => ({ messages: [...c.messages, m], state: nextState ?? c.state }));
  }, []);

  const book = useCallback(
    async (ready: NonNullable<AlixResponse["bookingReady"]>, scope: ScopeCard | null) => {
      try {
        const res = await fetch("/api/book-meeting", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...ready, scope }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error ?? "Booking failed");
        const confirmation = data as Confirmation;
        const text =
          confirmation.deliveryMode === "email"
            ? `You're booked, ${ready.name.split(" ")[0]}! Ali has your details and a receipt is on its way to ${ready.email}.`
            : `You're booked, ${ready.name.split(" ")[0]}! Ali will confirm by email. To be extra sure he sees it right away, send him the details on WhatsApp or email below.`;
        push({ id: uid(), role: "assistant", text, confirmation });
        speak(text);
        markBooked();
      } catch (err) {
        push({
          id: uid(),
          role: "assistant",
          text: `I couldn't finish the booking (${err instanceof Error ? err.message : "network error"}). You can reach Ali directly at ${siteConfig.email} or on WhatsApp ${siteConfig.phone.display}.`,
        });
      }
    },
    [markBooked, push, speak],
  );

  const send = useCallback(
    async (text: string, opts: { intent?: AlixRequest["intent"]; slot?: Partial<Slot> } = {}) => {
      const clean = text.trim();
      if ((!clean && !opts.intent && !opts.slot) || busy) return;
      const { messages: prev, state: st } = chatRef.current;
      if (clean) push({ id: uid(), role: "user", text: clean });
      setInput("");
      setBusy(true);
      try {
        const body: AlixRequest = {
          message: clean,
          intent: opts.intent,
          slot: opts.slot,
          history: prev.filter((m) => m.id !== "hello").slice(-10).map((m) => ({ role: m.role, text: m.text })),
          state: st,
        };
        const res = await fetch("/api/alix", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = (await res.json()) as AlixResponse & { error?: string };
        if (!res.ok) throw new Error(data.error ?? "Alix is unavailable");
        push(
          {
            id: uid(),
            role: "assistant",
            text: data.reply,
            scope: data.scope,
            slotPicker: data.slotPicker,
            actions: data.actions,
          },
          data.state,
        );
        speak(data.reply);
        if (data.bookingReady) await book(data.bookingReady, st.lastScope ?? data.state.lastScope);
      } catch (err) {
        push({
          id: uid(),
          role: "assistant",
          text: `Sorry, I couldn't reach my brain just now (${err instanceof Error ? err.message : "network error"}). You can email Ali at ${siteConfig.email}.`,
        });
      } finally {
        setBusy(false);
      }
    },
    [book, busy, push, speak],
  );

  /* A start request from outside (bubble chip, robot tap) runs once. */
  useEffect(() => {
    if (!chatOpen || !chatStart || lastStart.current === chatStart.id) return;
    lastStart.current = chatStart.id;
    const t = window.setTimeout(() => {
      const label = STARTERS.find((s) => s.intent === chatStart.intent)?.label ?? chatStart.text ?? "";
      void send(chatStart.text ?? label.replace(/^\S+\s/, ""), { intent: chatStart.intent });
    }, 250);
    return () => window.clearTimeout(t);
  }, [chatOpen, chatStart, send]);

  /* Focus, Escape, and stop listening/talking on close. */
  useEffect(() => {
    if (!chatOpen) {
      recRef.current?.stop();
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
      return;
    }
    const t = window.setTimeout(() => {
      if (window.matchMedia("(hover: hover)").matches) inputRef.current?.focus();
    }, 380);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeChat();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [chatOpen, closeChat]);

  const toggleMic = () => {
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const Ctor = recognitionCtor();
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    const base = input ? `${input.trim()} ` : "";
    rec.onresult = (e) => {
      let said = "";
      for (let i = 0; i < e.results.length; i++) said += e.results[i][0].transcript;
      setInput(base + said);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const clear = () => {
    window.speechSynthesis?.cancel();
    setChat({ messages: [GREETING], state: EMPTY_STATE });
  };

  const goTo = (target: string) => {
    if (target.startsWith("/")) {
      router.push(target);
      return;
    }
    if (target === "#alix-book") {
      void send("Book a discovery call", { intent: "book" });
      return;
    }
    if (target === "#alix-fit") {
      setTab("fit");
      return;
    }
    const el = document.querySelector(target);
    if (!el) {
      /* On a solution or case study page the home sections live at "/". */
      if (target.startsWith("#")) router.push(`/${target}`);
      return;
    }
    const top = el.getBoundingClientRect().top + window.scrollY - 8;
    const ev = new CustomEvent("site:scroll-to", { detail: { top }, cancelable: true });
    if (window.dispatchEvent(ev)) window.scrollTo({ top, behavior: "smooth" });
    if (window.matchMedia("(max-width: 639px)").matches) closeChat();
  };

  /* Fit check -> booking: the fit brief becomes the booking summary. */
  const bookFromFit = (fitBrief: string) => {
    const nextState: ChatState = { ...chatRef.current.state, lastScope: null, fitBrief };
    chatRef.current = { ...chatRef.current, state: nextState };
    setChat((c) => ({ ...c, state: nextState }));
    setTab("chat");
    void send("Book a call about my fit check", { intent: "book" });
  };

  const status = consultationBooked ? siteConfig.alixStatus.booked : siteConfig.alixStatus.open;
  const last = messages[messages.length - 1];

  return (
    <AnimatePresence>
      {chatOpen ? (
        <motion.section
          key="alix-drawer"
          role="dialog"
          aria-modal="false"
          aria-label={`Chat with ${GUIDE_NAME}, Ali's AI assistant`}
          className={cx(
            "fixed bottom-3 right-3 z-[140] flex flex-col overflow-hidden rounded-[22px] text-[#f4f1ea]",
            "h-[min(75dvh,620px)] w-[calc(100vw-24px)] sm:bottom-4 sm:right-4 sm:h-[min(540px,calc(100dvh-32px))] sm:w-[380px]",
            "border border-white/15 bg-[#131720]/95 shadow-[0_24px_60px_rgba(0,0,0,0.85)] backdrop-blur-xl",
          )}
          style={{ transformOrigin: "bottom right" }}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.97 }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* ---------------- header */}
          <header className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
            <Avatar active={busy} />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-[0.95rem] font-medium tracking-[-0.01em]">
                {GUIDE_NAME}
                <span className="t-label text-[0.55rem] text-white/45">AI assistant</span>
              </p>
              <p className="flex min-w-0 items-start gap-1.5 text-[0.7rem] leading-snug text-white/60">
                <span className="relative mt-[0.4em] flex h-1.5 w-1.5 shrink-0">
                  {!consultationBooked ? (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  ) : null}
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                </span>
                <span className="min-w-0">{status}</span>
              </p>
            </div>
            {canSpeak ? (
              <HeaderButton
                label={voiceReply ? "Turn voice replies off" : "Turn voice replies on"}
                pressed={voiceReply}
                onClick={() => setVoiceReply((v) => !v)}
              >
                <SpeakerGlyph on={voiceReply} />
              </HeaderButton>
            ) : null}
            <HeaderButton label="Clear chat" onClick={clear}>
              <svg {...glyph}>
                <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
              </svg>
            </HeaderButton>
            <HeaderButton label="Close chat" onClick={closeChat}>
              <svg {...glyph}>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </HeaderButton>
          </header>

          {/* ---------------- tabs */}
          <div role="tablist" aria-label="Alix modes" className="flex gap-1 border-b border-white/10 px-3 py-2">
            {(
              [
                ["chat", "Chat"],
                ["fit", "Fit / Brief Check"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`alix-tab-${id}`}
                aria-selected={tab === id}
                aria-controls={`alix-panel-${id}`}
                onClick={() => setTab(id)}
                className={cx(
                  "min-h-9 flex-1 rounded-full px-3 text-[0.8rem] transition-colors",
                  tab === id ? "bg-white/[0.12] font-medium text-white" : "text-white/55 hover:bg-white/[0.05] hover:text-white/85",
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "fit" ? (
            <div id="alix-panel-fit" role="tabpanel" aria-labelledby="alix-tab-fit" className="flex min-h-0 flex-1 flex-col">
              {/* Remounts with a fresh prefill whenever a page asks for one. */}
              <AlixFitPanel key={fitPrefill?.id ?? 0} initialBrief={fitPrefill?.text ?? ""} onBook={bookFromFit} />
            </div>
          ) : (
          <div id="alix-panel-chat" role="tabpanel" aria-labelledby="alix-tab-chat" className="flex min-h-0 flex-1 flex-col">
          {/* ---------------- messages */}
          <div
            ref={listRef}
            data-lenis-prevent
            className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4"
            aria-live="polite"
            aria-relevant="additions"
          >
            {messages.map((m) => (
              <Message
                key={m.id}
                m={m}
                isLast={m === last}
                busy={busy}
                onLock={() => send("Lock this scope and schedule a call", { intent: "book" })}
                onSlot={(slot, label) => send(label, { slot })}
                onAction={goTo}
              />
            ))}
            {busy ? <Typing /> : null}
          </div>

          {/* ---------------- starters + input */}
          <div className="border-t border-white/10 px-3 pb-3 pt-2.5">
            <div data-lenis-prevent className="no-scrollbar -mx-3 mb-2.5 flex gap-1.5 overflow-x-auto px-3">
              <button
                type="button"
                onClick={() => setTab("fit")}
                className="shrink-0 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-[0.76rem] text-white/85 transition-colors hover:border-white/40 hover:bg-white/10"
              >
                {"\u{1F9E9}"} Check JD / Brief Fit
              </button>
              {STARTERS.map((s) => (
                <button
                  key={s.intent}
                  type="button"
                  disabled={busy}
                  onClick={() => send(s.label.replace(/^\S+\s/, ""), { intent: s.intent })}
                  className="shrink-0 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-[0.76rem] text-white/85 transition-colors hover:border-white/40 hover:bg-white/10 disabled:opacity-50"
                >
                  {s.label}
                </button>
              ))}
            </div>
            <form
              className="flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void send(input);
              }}
            >
              <label htmlFor="alix-input" className="sr-only">
                Message {GUIDE_NAME}
              </label>
              <div
                className={cx(
                  "flex min-w-0 flex-1 items-center rounded-full border bg-white/[0.06] pl-4 pr-1 transition-colors",
                  listening ? "border-cyan-400/70 shadow-[0_0_0_4px_rgba(34,211,238,0.15)]" : "border-white/15 focus-within:border-white/40",
                )}
              >
                <input
                  id="alix-input"
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={listening ? "Listening…" : "Ask Alix anything…"}
                  autoComplete="off"
                  maxLength={1000}
                  className="h-11 min-w-0 flex-1 bg-transparent text-base text-[#f4f1ea] outline-none placeholder:text-white/40"
                />
                {canListen ? (
                  <button
                    type="button"
                    onClick={toggleMic}
                    aria-label={listening ? "Stop listening" : "Speak your message"}
                    aria-pressed={listening}
                    className={cx(
                      "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors",
                      listening ? "text-cyan-300" : "text-white/60 hover:text-white",
                    )}
                  >
                    {listening ? (
                      <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-cyan-400/30" />
                    ) : null}
                    <svg {...glyph}>
                      <rect x="9" y="3" width="6" height="11" rx="3" />
                      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
                    </svg>
                  </button>
                ) : null}
              </div>
              <button
                type="submit"
                disabled={busy || !input.trim()}
                aria-label="Send message"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition-opacity disabled:opacity-40"
                style={{ background: `linear-gradient(135deg, ${AI.blue}, ${AI.violet})` }}
              >
                <svg {...glyph}>
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            </form>
          </div>
          </div>
          )}
        </motion.section>
      ) : null}
    </AnimatePresence>
  );
}

/* ============================================================== MESSAGES */

function Message({
  m,
  isLast,
  busy,
  onLock,
  onSlot,
  onAction,
}: {
  m: ChatMessage;
  isLast: boolean;
  busy: boolean;
  onLock: () => void;
  onSlot: (slot: Slot, label: string) => void;
  onAction: (target: string) => void;
}) {
  const mine = m.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className={cx("flex flex-col gap-2", mine ? "items-end" : "items-start")}
    >
      <p
        className={cx(
          "max-w-[88%] whitespace-pre-line break-words px-3.5 py-2.5 text-[0.9rem] leading-relaxed",
          mine
            ? "rounded-[16px_16px_4px_16px] bg-[#3157ff] text-white"
            : "rounded-[16px_16px_16px_4px] bg-white/[0.07] text-[#f4f1ea]",
        )}
      >
        {m.text}
      </p>
      {m.scope ? <ScopeEstimateCard card={m.scope} onLock={onLock} disabled={busy || !isLast} /> : null}
      {m.slotPicker && isLast ? <SlotPicker picker={m.slotPicker} onPick={onSlot} disabled={busy} /> : null}
      {m.confirmation ? <MeetingConfirmedCard c={m.confirmation} /> : null}
      {m.actions?.length ? (
        <div className="flex flex-wrap gap-1.5">
          {m.actions.map((a) => (
            <button
              key={a.label}
              type="button"
              onClick={() => onAction(a.target)}
              className="rounded-full border border-white/20 px-3 py-1.5 text-[0.76rem] text-white/85 transition-colors hover:border-white/50"
            >
              {a.label}
            </button>
          ))}
        </div>
      ) : null}
    </motion.div>
  );
}

function ScopeEstimateCard({ card, onLock, disabled }: { card: ScopeCard; onLock: () => void; disabled: boolean }) {
  return (
    <div className="w-full max-w-[92%] overflow-hidden rounded-2xl border border-white/12 bg-[#0b0d10]/70">
      <div
        className="px-4 py-3"
        style={{ background: `linear-gradient(120deg, ${AI.blue}26, ${AI.violet}1f 60%, transparent)` }}
      >
        <p className="t-label text-[0.55rem] text-white/50">Ballpark scope</p>
        <p className="mt-1 text-[0.98rem] font-medium leading-snug tracking-[-0.01em]">{card.projectType}</p>
      </div>
      <dl className="space-y-3 px-4 py-3 text-[0.82rem]">
        <div>
          <dt className="t-label text-[0.55rem] text-white/45">Recommended stack</dt>
          <dd className="mt-1.5 flex flex-wrap gap-1">
            {card.stack.map((s) => (
              <span key={s} className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[0.74rem] text-white/85">
                {s}
              </span>
            ))}
          </dd>
        </div>
        <div>
          <dt className="t-label text-[0.55rem] text-white/45">Estimated timeline</dt>
          <dd className="mt-1 text-[1.05rem] font-medium text-[#c8f542]">{card.timeline}</dd>
        </div>
        <div>
          <dt className="t-label text-[0.55rem] text-white/45">Key deliverables</dt>
          <dd>
            <ul className="mt-1.5 space-y-1 text-white/80">
              {card.deliverables.map((d) => (
                <li key={d} className="flex gap-2">
                  <span aria-hidden="true" className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-[#93c5fd]" />
                  {d}
                </li>
              ))}
            </ul>
          </dd>
        </div>
        {card.similar ? (
          <p className="text-[0.76rem] text-white/50">Similar build: {card.similar.name}</p>
        ) : null}
      </dl>
      <div className="px-4 pb-4">
        <button
          type="button"
          onClick={onLock}
          disabled={disabled}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#f4f1ea] px-4 text-[0.86rem] font-medium text-[#0e0e10] transition-colors hover:bg-[#c8f542] disabled:opacity-50"
        >
          Lock This Scope &amp; Schedule Call <span aria-hidden="true">→</span>
        </button>
        <p className="mt-2 text-center text-[0.68rem] text-white/40">Estimate only. Ali confirms scope and quote on the call.</p>
      </div>
    </div>
  );
}

function SlotPicker({
  picker,
  onPick,
  disabled,
}: {
  picker: NonNullable<ChatMessage["slotPicker"]>;
  onPick: (slot: Slot, label: string) => void;
  disabled: boolean;
}) {
  const [day, setDay] = useState<string | undefined>(picker.picked?.day);
  const [win, setWin] = useState<TimeWindow | undefined>(picker.picked?.window);

  const choose = (d?: string, w?: TimeWindow) => {
    const nd = d ?? day;
    const nw = w ?? win;
    setDay(nd);
    setWin(nw);
    if (nd && nw) {
      const dl = picker.days.find((x) => x.day === nd)?.label ?? nd;
      const wl = picker.windows.find((x) => x.window === nw)?.label ?? nw;
      onPick({ day: nd, window: nw }, `${dl}, ${wl}`);
    }
  };

  const pill = (on: boolean) =>
    cx(
      "rounded-full border px-3 py-1.5 text-[0.78rem] transition-colors disabled:opacity-50",
      on ? "border-[#93c5fd] bg-[#3157ff] text-white" : "border-white/15 bg-white/[0.05] text-white/85 hover:border-white/40",
    );

  return (
    <div className="w-full max-w-[92%] rounded-2xl border border-white/12 bg-[#0b0d10]/70 p-3.5">
      <p className="t-label text-[0.55rem] text-white/45">Day</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {picker.days.map((d) => (
          <button key={d.day} type="button" disabled={disabled} className={pill(day === d.day)} onClick={() => choose(d.day)}>
            {d.label}
          </button>
        ))}
      </div>
      <p className="t-label mt-3.5 text-[0.55rem] text-white/45">Time (Italy · UTC)</p>
      <div className="mt-2 flex flex-col gap-1.5">
        {picker.windows.map((w) => (
          <button
            key={w.window}
            type="button"
            disabled={disabled}
            className={cx(pill(win === w.window), "flex items-baseline justify-between gap-3 rounded-xl text-left")}
            onClick={() => choose(undefined, w.window)}
          >
            <span className="font-medium">{w.label}</span>
            <span className="text-[0.68rem] opacity-70">{w.detail}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function MeetingConfirmedCard({ c }: { c: Confirmation }) {
  return (
    <div className="w-full max-w-[92%] overflow-hidden rounded-2xl border border-emerald-400/30 bg-emerald-400/[0.07]">
      <div className="flex items-center gap-2.5 border-b border-emerald-400/20 px-4 py-3">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400 text-[#06281c]">
          <svg {...glyph} width={13} height={13} strokeWidth={3}>
            <path d="M5 12l5 5 9-10" />
          </svg>
        </span>
        <div>
          <p className="text-[0.92rem] font-medium">Meeting requested</p>
          <p className="t-meta text-[0.66rem] text-emerald-200/70">Ref {c.reference}</p>
        </div>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 px-4 py-3 text-[0.8rem]">
        <dt className="text-white/45">Name</dt>
        <dd className="min-w-0 break-words">{c.name}</dd>
        <dt className="text-white/45">Email</dt>
        <dd className="min-w-0 break-all">{c.email}</dd>
        <dt className="text-white/45">When</dt>
        <dd className="min-w-0">{c.slotLabel}</dd>
        <dt className="text-white/45">Brief</dt>
        <dd className="min-w-0 break-words text-white/80">{c.summary}</dd>
      </dl>
      <div className="flex flex-col gap-2 px-4 pb-4">
        <a
          href={c.calendarUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-emerald-400 px-4 text-[0.84rem] font-medium text-[#06281c] transition-colors hover:bg-emerald-300"
        >
          Add to Google Calendar <span aria-hidden="true">↗</span>
        </a>
        {c.deliveryMode === "fallback" ? (
          <div className="flex gap-2">
            {c.backup.whatsapp ? (
              <a
                href={c.backup.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 flex-1 items-center justify-center rounded-full border border-white/20 px-3 text-[0.8rem] text-white/90 hover:border-white/50"
              >
                Open WhatsApp
              </a>
            ) : null}
            <a
              href={c.backup.email}
              className="flex min-h-11 flex-1 items-center justify-center rounded-full border border-white/20 px-3 text-[0.8rem] text-white/90 hover:border-white/50"
            >
              Email backup
            </a>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ================================================================ BITS */

const glyph = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function HeaderButton({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={cx(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors",
        pressed ? "bg-white/15 text-white" : "text-white/60 hover:bg-white/10 hover:text-white",
      )}
    >
      {children}
    </button>
  );
}

function SpeakerGlyph({ on }: { on: boolean }) {
  return (
    <svg {...glyph}>
      <path d="M4 9v6h4l5 4V5L8 9H4z" />
      {on ? <path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12" /> : <path d="M17 9l4 6M21 9l-4 6" />}
    </svg>
  );
}

function Avatar({ active }: { active: boolean }) {
  return (
    <span className="relative flex h-10 w-10 shrink-0 items-center justify-center">
      <motion.span
        aria-hidden="true"
        className="absolute inset-0 rounded-full blur-[6px]"
        style={{ background: `conic-gradient(${AI.cyan}, ${AI.blue}, ${AI.violet}, ${AI.magenta}, ${AI.cyan})` }}
        animate={{ opacity: active ? [0.55, 0.95, 0.55] : 0.55, rotate: 360 }}
        transition={{ opacity: { duration: 1.4, repeat: Infinity }, rotate: { duration: 8, repeat: Infinity, ease: "linear" } }}
      />
      <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#f4f1ea] ring-1 ring-white/20">
        <AlixHead className="h-7 w-7" />
      </span>
    </span>
  );
}

function Typing() {
  return (
    <div className="flex items-center gap-1 rounded-[16px_16px_16px_4px] bg-white/[0.07] px-3.5 py-3 w-fit" aria-label={`${GUIDE_NAME} is typing`}>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="block h-1.5 w-1.5 rounded-full bg-white/70"
          animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}
