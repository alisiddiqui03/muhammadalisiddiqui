"use client";

import { siteConfig } from "@/lib/site";
import { useAiGuideOptional } from "@/context/AiGuideContext";

/**
 * The FAQ's left column anchor: live availability, how calls work, and two
 * ways to ask what the four questions don't cover.
 */
export function FaqAside() {
  const guide = useAiGuideOptional();
  const booked = guide?.consultationBooked;
  return (
    <aside className="relative z-10 mt-10 rounded-2xl border border-[var(--line-paper)] bg-frame/90 p-5 backdrop-blur-[2px] sm:p-6">
      <p className="flex items-center gap-2 text-[0.8rem] text-muted-ink">
        <span aria-hidden="true" className="relative flex h-2 w-2 shrink-0">
          {!booked ? <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" /> : null}
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        {booked ? siteConfig.alixStatus.booked : siteConfig.alixStatus.open}
      </p>
      <dl className="mt-4 space-y-3 text-[0.92rem] leading-snug">
        <div>
          <dt className="t-label text-[0.58rem] text-muted-ink">How it starts</dt>
          <dd className="mt-1 text-ink">A short discovery call: your goals, users and must have features.</dd>
        </div>
        <div>
          <dt className="t-label text-[0.58rem] text-muted-ink">Where and when</dt>
          <dd className="mt-1 text-ink">Remote from {siteConfig.location}, with call slots in CET and UTC.</dd>
        </div>
      </dl>
      <p className="mt-4 text-[0.9rem] text-muted-ink">Question not listed? Alix answers instantly.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => guide?.openChat({ tab: "chat" })}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 text-[0.85rem] font-medium text-paper transition-colors hover:bg-accent hover:text-white"
        >
          Ask Alix <span aria-hidden="true">→</span>
        </button>
        <button
          type="button"
          onClick={() => guide?.openChat({ tab: "fit" })}
          className="inline-flex min-h-11 items-center rounded-full border border-ink/20 px-4 text-[0.85rem] text-ink transition-colors hover:border-accent"
        >
          Check JD / Brief Fit
        </button>
      </div>
    </aside>
  );
}
