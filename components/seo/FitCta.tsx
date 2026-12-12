"use client";

import { useAiGuideOptional } from "@/context/AiGuideContext";
import { cx } from "@/lib/utils";

/** Opens Alix's Fit / Brief Check, prefilled for this page's capability. */
export function FitCta({ brief, label = "Check Your Project Fit", variant = "solid" }: { brief: string; label?: string; variant?: "solid" | "outline" | "inverse" }) {
  const guide = useAiGuideOptional();
  return (
    <button
      type="button"
      onClick={() => guide?.openChat({ tab: "fit", brief })}
      className={cx(
        "group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-[0.95rem] font-medium transition-colors duration-300",
        variant === "solid"
          ? "bg-ink text-paper hover:bg-accent hover:text-white"
          : variant === "inverse"
            ? "bg-paper text-ink hover:bg-lime hover:text-[#0e0e10]"
            : "border border-ink/20 text-ink hover:border-accent",
      )}
    >
      {label}
      <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
    </button>
  );
}

/** Opens Alix's chat, starting the booking flow. */
export function BookCta() {
  const guide = useAiGuideOptional();
  return (
    <button
      type="button"
      onClick={() => guide?.openChat({ intent: "book" })}
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-ink/20 px-6 text-[0.95rem] font-medium text-ink transition-colors duration-300 hover:border-accent"
    >
      Book a Call
    </button>
  );
}
