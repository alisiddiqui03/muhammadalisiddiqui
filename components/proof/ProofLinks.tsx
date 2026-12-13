import Link from "next/link";
import type { ProofLink } from "@/lib/proof";
import { ArrowUpRight } from "@/components/ui/Arrow";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { cx } from "@/lib/utils";

/**
 * Openable proof as pills: live site, stores, public GitHub repositories,
 * an optional case study, and the honest status pill (NDA or private code).
 *
 * Works on server and client surfaces alike (no state). External links open
 * in a new tab with noopener noreferrer. `tone` matches the surface: "dark"
 * for the archive and viewer, "light" for the solution and case study pages.
 * `size="sm"` keeps rows compact and gets its 44px target from `.tap`.
 */
export function ProofLinks({
  links,
  status,
  caseHref,
  tone = "light",
  size = "md",
  className,
  label = "Verifiable proof and links",
}: {
  links: readonly ProofLink[];
  status?: string;
  caseHref?: string;
  tone?: "light" | "dark";
  size?: "sm" | "md";
  className?: string;
  label?: string;
}) {
  if (!links.length && !status && !caseHref) return null;

  const dark = tone === "dark";
  const pill = cx(
    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-medium transition-[border-color,background-color,color] duration-300",
    size === "sm" ? "tap h-8 px-3 text-[0.74rem]" : "min-h-11 px-4 text-[0.86rem]",
  );
  const linkPill = cx(
    pill,
    dark
      ? "border-white/25 bg-white/[0.06] text-paper hover:border-paper hover:bg-white/[0.12]"
      : "border-ink/20 bg-frame text-ink hover:border-accent hover:text-accent",
  );
  const icon = size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5";

  return (
    <ul aria-label={label} className={cx("flex flex-wrap items-center gap-2", className)}>
      {links.map((l) => (
        <li key={l.url}>
          <a href={l.url} target="_blank" rel="noopener noreferrer" className={linkPill}>
            {l.kind === "github" ? <SocialIcon name="github" className={icon} /> : null}
            {l.label}
            <ArrowUpRight className={cx(icon, "opacity-70")} />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
      {caseHref ? (
        <li>
          <Link
            href={caseHref}
            className={cx(
              pill,
              dark
                ? "border-lime/60 text-lime hover:border-lime hover:bg-lime/10"
                : "border-accent/50 text-accent hover:border-accent hover:bg-accent/5",
            )}
          >
            Read Case Study
            <span aria-hidden="true">→</span>
          </Link>
        </li>
      ) : null}
      {status ? (
        <li>
          <span
            className={cx(
              pill,
              "cursor-default border-dashed",
              dark ? "border-white/30 text-paper/75" : "border-ink/30 text-muted-ink",
            )}
          >
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={icon}>
              <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
              <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            {status}
          </span>
        </li>
      ) : null}
    </ul>
  );
}
