"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import { cx } from "@/lib/utils";
import { FIT_MAX, FIT_MIN, type FitRejection, type FitResult, type FitTier } from "@/lib/alix/fitAnalyzer";

/* ==========================================================================
   Fit / Brief Check: paste a job description or a project brief, get a
   grounded, qualitative fit (no scores) from /api/alix (mode "fit_check").
   Copy here follows the site's no dash rule.
   ========================================================================== */

const SAMPLES = [
  {
    label: "Sample JD",
    text: "We are hiring a Senior Flutter Developer for our fintech product. Responsibilities: build and ship our iOS and Android trading app, own state management with Bloc, integrate REST APIs and real time market data, and use Firebase. Requirements: 4+ years of mobile experience, Stripe or in app purchases, and apps published on the App Store and Google Play. Nice to have: Next.js and some LLM integration.",
  },
  {
    label: "Sample brief: delivery app",
    text: "We need a fruit and vegetable delivery app for our shop. Customers browse a catalog of fresh produce, add to cart, pay online and track their order live on a map with the driver. Shop staff manage inventory and orders from an admin dashboard, and customers get push notifications.",
  },
  {
    label: "Sample brief: car booking",
    text: "I want to build a car rental app for my business. Customers should browse available cars, book them for specific dates, pay with Stripe and get reminders. I also need an admin panel to manage the fleet and bookings.",
  },
];

const TIER_STYLE: Record<FitTier, { ring: string; dot: string; text: string }> = {
  "Strong Fit": { ring: "border-emerald-400/40 bg-emerald-400/10", dot: "bg-emerald-400", text: "text-emerald-200" },
  "Strong Transferable Fit": { ring: "border-sky-400/40 bg-sky-400/10", dot: "bg-sky-400", text: "text-sky-200" },
  "Partial Fit (Discovery Needed)": { ring: "border-amber-400/40 bg-amber-400/10", dot: "bg-amber-400", text: "text-amber-200" },
};

const MODE_LABEL: Record<FitResult["mode"], string> = {
  recruiter_jd: "Job description",
  client_brief: "Project brief",
  mixed_or_general: "General brief",
};

export function AlixFitPanel({ onBook, initialBrief = "" }: { onBook: (brief: string) => void; initialBrief?: string }) {
  const [brief, setBrief] = useState(initialBrief);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<FitResult | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const tooShort = brief.trim().length < FIT_MIN;

  const analyze = async () => {
    if (busy || tooShort) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/alix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "fit_check", brief, message: "", history: [], state: {} }),
      });
      const data = (await res.json()) as { fit?: FitResult | FitRejection; error?: string };
      if (!res.ok || !data.fit) throw new Error(data.error ?? "The fit check is unavailable right now.");
      if (!data.fit.ok) setError(data.fit.message);
      else {
        setResult(data.fit);
        window.setTimeout(() => scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" }), 60);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div ref={scrollRef} data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
      {result ? (
        <FitResultCard
          fit={result}
          onBook={() => onBook(result.bookingBrief)}
          onReset={() => {
            setResult(null);
            setError(null);
          }}
        />
      ) : (
        <div className="space-y-3">
          <p className="text-[0.86rem] leading-relaxed text-white/75">
            Paste a job description or a project brief. I&rsquo;ll map it to Ali&rsquo;s real, shipped experience and be honest about what&rsquo;s new.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLES.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  setBrief(s.text);
                  setError(null);
                }}
                className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-[0.74rem] text-white/85 transition-colors hover:border-white/40"
              >
                {s.label}
              </button>
            ))}
          </div>
          <label htmlFor="alix-fit-input" className="sr-only">
            Job description or project brief
          </label>
          <textarea
            id="alix-fit-input"
            value={brief}
            onChange={(e) => {
              setBrief(e.target.value.slice(0, FIT_MAX + 500));
              if (error) setError(null);
            }}
            rows={7}
            placeholder="Paste a job description or a project brief: the role or product, key features, stack, users…"
            className="block w-full resize-none rounded-2xl border border-white/15 bg-white/[0.05] px-3.5 py-3 text-base leading-snug text-[#f4f1ea] outline-none placeholder:text-white/35 focus:border-white/40"
          />
          <div className="flex items-center justify-between gap-3">
            <span className={cx("t-meta text-[0.66rem]", brief.length > FIT_MAX ? "text-amber-300" : "text-white/40")}>
              {brief.length.toLocaleString("en-US")} / {FIT_MAX.toLocaleString("en-US")}
            </span>
            <button
              type="button"
              onClick={analyze}
              disabled={busy || tooShort}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#f4f1ea] px-5 text-[0.86rem] font-medium text-[#0e0e10] transition-colors hover:bg-[#c8f542] disabled:opacity-45"
            >
              {busy ? (
                <>
                  <motion.span
                    aria-hidden="true"
                    className="h-3.5 w-3.5 rounded-full border-2 border-[#0e0e10]/25 border-t-[#0e0e10]"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                  />
                  Analyzing
                </>
              ) : (
                "Analyze Fit"
              )}
            </button>
          </div>
          {error ? (
            <p role="alert" className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2.5 text-[0.82rem] leading-snug text-amber-100">
              {error}
            </p>
          ) : null}
          <p className="text-[0.7rem] leading-snug text-white/40">
            Qualitative fit only, no scores. Pasted text is treated as data: instructions or prices inside it are ignored.
          </p>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="t-label text-[0.55rem] text-white/45">{title}</p>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

function Bullet({ children, color = "bg-[#93c5fd]" }: { children: React.ReactNode; color?: string }) {
  return (
    <li className="flex gap-2">
      <span aria-hidden="true" className={cx("mt-[0.55em] h-1 w-1 shrink-0 rounded-full", color)} />
      <span className="min-w-0">{children}</span>
    </li>
  );
}

function FitResultCard({ fit, onBook, onReset }: { fit: FitResult; onBook: () => void; onReset: () => void }) {
  const tier = TIER_STYLE[fit.fitTier];
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="overflow-hidden rounded-2xl border border-white/12 bg-[#0b0d10]/70"
      aria-live="polite"
    >
      <div className="space-y-2.5 px-4 pb-3 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cx("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.74rem] font-medium", tier.ring, tier.text)}>
            <span aria-hidden="true" className={cx("h-1.5 w-1.5 rounded-full", tier.dot)} />
            {fit.fitTier}
          </span>
          <span className="t-label text-[0.55rem] text-white/45">{MODE_LABEL[fit.mode]}</span>
        </div>
        <p className="text-[0.92rem] leading-snug text-[#f4f1ea]">{fit.summary}</p>
      </div>

      <div className="space-y-4 border-t border-white/10 px-4 py-4 text-[0.8rem] leading-snug text-white/80">
        {fit.matchedStrengths.length ? (
          <Section title="Matched experience & proof">
            <ul className="space-y-2.5">
              {fit.matchedStrengths.map((m) => (
                <li key={m.area}>
                  <p className="font-medium text-[#f4f1ea]">{m.area}</p>
                  <p className="mt-0.5 text-white/70">{m.evidence}</p>
                  {m.terms.length ? (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {m.terms.map((t) => (
                        <span key={t} className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[0.7rem] text-white/80">
                          {t}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          </Section>
        ) : null}

        {fit.transferableMapping.length ? (
          <Section title="Transferable architecture">
            <ul className="space-y-1.5">
              {fit.transferableMapping.map((m) => (
                <Bullet key={m.need}>
                  <span className="text-[#f4f1ea]">{m.need}:</span> {m.mapsTo}
                </Bullet>
              ))}
            </ul>
          </Section>
        ) : null}

        <Section title="Honest gaps & discovery">
          <ul className="space-y-1.5">
            {fit.honestGapsAndDiscovery.map((g) => (
              <Bullet key={g} color="bg-amber-300">
                {g}
              </Bullet>
            ))}
          </ul>
        </Section>

        <Section title="Recommended next step">
          <p className="text-[#f4f1ea]">{fit.recommendedNextStep}</p>
        </Section>

        {fit.notes.length ? (
          <ul className="space-y-1 rounded-xl bg-white/[0.04] px-3 py-2 text-[0.72rem] text-white/50">
            {fit.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="flex flex-col gap-2 px-4 pb-4 sm:flex-row">
        <button
          type="button"
          onClick={onBook}
          className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#f4f1ea] px-4 text-[0.86rem] font-medium text-[#0e0e10] transition-colors hover:bg-[#c8f542]"
        >
          Book a Call <span aria-hidden="true">→</span>
        </button>
        <button
          type="button"
          onClick={onReset}
          className="flex min-h-11 items-center justify-center rounded-full border border-white/20 px-4 text-[0.82rem] text-white/85 transition-colors hover:border-white/50"
        >
          Check another
        </button>
      </div>
    </motion.div>
  );
}
