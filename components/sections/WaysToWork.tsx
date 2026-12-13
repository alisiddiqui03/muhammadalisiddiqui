import Link from "next/link";
import { ENGAGEMENTS } from "@/lib/seo/catalog";
import { FitCta } from "@/components/seo/FitCta";
import { cx } from "@/lib/utils";

/**
 * Ways to Work Together: three engagement tracks a client or recruiter can
 * place themselves in at a glance. No prices, no invented quotes or metrics:
 * each track lists what is included, grounded proof, and one button that
 * opens Alix's Fit / Brief Check prefilled for that track.
 *
 * Server rendered (FitCta is the only client island), so the copy is plain
 * HTML for search and AI crawlers. `WaysToWorkTracks` is the bare card set,
 * reused on /solutions with `headingLevel="h3"` under its own h2.
 */
export function WaysToWorkTracks({ headingLevel = "h3" }: { headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <ol className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5">
      {ENGAGEMENTS.map((e, i) => (
        <li
          key={e.slug}
          id={`track-${e.slug}`}
          className={cx(
            "flex flex-col rounded-3xl border p-6 sm:p-7",
            i === 0 ? "border-ink bg-ink text-paper" : "border-[var(--line-paper)] bg-frame text-ink",
          )}
        >
          <p className={cx("t-meta tnum text-[0.7rem]", i === 0 ? "text-lime" : "text-accent")}>
            Track {String(i + 1).padStart(2, "0")}
          </p>
          <H className="mt-3 text-[clamp(1.35rem,2vw,1.65rem)] font-medium leading-tight tracking-[-0.03em]">
            {e.name}
          </H>
          <p className={cx("mt-3 text-[0.98rem] leading-relaxed", i === 0 ? "text-paper/80" : "text-muted-ink")}>
            {e.promise}
          </p>

          <p className={cx("t-label mt-6 text-[0.6rem]", i === 0 ? "text-paper/55" : "text-muted-ink")}>Best for</p>
          <p className="mt-1.5 text-[0.95rem] leading-snug">{e.bestFor}</p>

          <p className={cx("t-label mt-5 text-[0.6rem]", i === 0 ? "text-paper/55" : "text-muted-ink")}>Includes</p>
          <ul className="mt-2 space-y-1.5">
            {e.includes.map((x) => (
              <li key={x} className="flex gap-2.5 text-[0.93rem] leading-snug">
                <span
                  aria-hidden="true"
                  className={cx("mt-[0.5em] h-1.5 w-1.5 shrink-0 rounded-full", i === 0 ? "bg-lime" : "bg-accent")}
                />
                {x}
              </li>
            ))}
          </ul>

          <p className={cx("t-label mt-5 text-[0.6rem]", i === 0 ? "text-paper/55" : "text-muted-ink")}>Proof</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {e.proof.map((p) => (
              <li key={p.name}>
                {p.href ? (
                  <Link
                    href={p.href}
                    className={cx(
                      "tap inline-flex items-center rounded-full border px-2.5 py-1 text-[0.8rem] transition-colors",
                      i === 0
                        ? "border-white/25 text-paper hover:border-lime hover:text-lime"
                        : "border-ink/15 text-ink hover:border-accent hover:text-accent",
                    )}
                  >
                    {p.name}
                  </Link>
                ) : (
                  <span
                    className={cx(
                      "inline-flex items-center rounded-full px-2.5 py-1 text-[0.8rem]",
                      i === 0 ? "bg-white/10 text-paper/85" : "bg-ink/[0.05] text-ink/80",
                    )}
                  >
                    {p.name}
                  </span>
                )}
              </li>
            ))}
          </ul>

          <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-7">
            <FitCta brief={e.fitBrief} label="Check My Fit" variant={i === 0 ? "inverse" : "solid"} />
            <Link
              href={e.learnMore.href}
              className={cx(
                "tap text-[0.9rem] underline underline-offset-4 transition-colors",
                i === 0 ? "decoration-white/30 text-paper/80 hover:text-lime" : "decoration-ink/25 text-muted-ink hover:text-accent",
              )}
            >
              {e.learnMore.label}
            </Link>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Homepage section, placed right before the closing Contact band. */
export function WaysToWork() {
  return (
    <section id="engage" className="section-y relative scroll-mt-24 bg-paper" aria-labelledby="engage-heading">
      <div className="shell-wide relative">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10">
          <div>
            <span className="sticker sticker-accent">Engagement</span>
            <h2 id="engage-heading" className="t-display mt-7 max-w-[14ch] text-ink">
              Ways to work together.
            </h2>
          </div>
          <p className="t-body measure text-muted-ink md:max-w-[30rem] md:pb-3">
            Three clear tracks. Pick the closest one, paste your brief and Alix shows how it maps to shipped work. Scope and quote are confirmed together on a call.
          </p>
        </div>
        <div className="mt-[clamp(2.5rem,6vh,4rem)]">
          <WaysToWorkTracks />
        </div>
      </div>
    </section>
  );
}
