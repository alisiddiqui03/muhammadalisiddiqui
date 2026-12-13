import Link from "next/link";
import { me, siteConfig, socialLinks } from "@/lib/site";
import { CASE_STUDIES, SOLUTIONS } from "@/lib/seo/catalog";
import { NOTES } from "@/lib/seo/notes";
import { AnimatedLink } from "@/components/ui/AnimatedLink";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { DotTrail, Halftone, InkArrow, Plus } from "@/components/collage/Marks";
import { AmbientDepth } from "@/components/ui/AmbientDepth";

/**
 * Footer.
 *
 * One name, one line, a few links. The four-column corporate footer this
 * replaced was carrying navigation the page already gives you twice.
 */
export function Footer() {
  return (
    <footer className="theme-island relative overflow-hidden border-t border-[var(--line-paper)] bg-[#0e0e10] pb-44 pt-[clamp(3rem,8vh,5.5rem)] md:pb-9 text-paper">
      <AmbientDepth glow="bottom" />
      <Halftone
        gap={12}
        dot={1.7}
        className="pointer-events-none absolute -right-6 top-6 h-40 w-56 text-paper/[0.07]"
      />
      <Plus className="pointer-events-none absolute left-[12%] top-10 h-4 w-4 text-lime/60" />
      {/* Minimal by design — the footer is an ending, not another section. */}
      <DotTrail aria-hidden="true" className="pointer-events-none absolute right-[8%] top-14 hidden h-3 w-28 text-paper/20 lg:block" />
      <InkArrow aria-hidden="true" className="pointer-events-none absolute bottom-[18%] right-[6%] hidden h-6 w-16 -rotate-[14deg] text-paper/25 lg:block" />

      <div className="shell-wide relative">
        <p
          className="font-medium leading-[0.82] tracking-[-0.055em]"
          style={{ fontSize: "clamp(3.2rem,13vw,11rem)" }}
        >
          {siteConfig.shortName}
        </p>
        <p className="note note-ink mt-4">{me.platforms.join(" / ")}</p>

        {/* Crawlable paths to every solution, case study and note. */}
        <nav aria-label="Solutions, case studies and notes" className="mt-[clamp(2.5rem,6vh,4rem)] grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="t-label text-paper/45">
              <Link href="/solutions" className="transition-colors hover:text-paper">Solutions</Link>
            </p>
            <ul className="mt-3 space-y-1.5">
              {SOLUTIONS.map((s) => (
                <li key={s.slug}>
                  <AnimatedLink href={`/solutions/${s.slug}`} className="text-[0.98rem] text-paper/80">
                    {s.title}
                  </AnimatedLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="t-label text-paper/45">
              <Link href="/work" className="transition-colors hover:text-paper">Case studies</Link>
            </p>
            <ul className="mt-3 space-y-1.5">
              {CASE_STUDIES.map((c) => (
                <li key={c.slug}>
                  <AnimatedLink href={`/work/${c.slug}`} className="text-[0.98rem] text-paper/80">
                    {c.title}
                  </AnimatedLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="t-label text-paper/45">
              <Link href="/notes" className="transition-colors hover:text-paper">Notes</Link>
            </p>
            <ul className="mt-3 space-y-1.5">
              {NOTES.map((n) => (
                <li key={n.slug}>
                  <AnimatedLink href={`/notes/${n.slug}`} className="text-[0.98rem] text-paper/80">
                    {n.title}
                  </AnimatedLink>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="mt-[clamp(2.5rem,6vh,4rem)] flex flex-wrap items-end justify-between gap-x-10 gap-y-6 border-t border-[var(--line-ink)] pt-7">
          <ul className="flex flex-wrap items-center gap-x-8 gap-y-3">
            {socialLinks.map((l) => (
              <li key={l.label}>
                <AnimatedLink href={l.href} external className="text-[1.02rem] text-paper/85">
                  <span className="inline-flex items-center gap-2">
                    <SocialIcon name={l.key} />
                    {l.label}
                  </span>
                </AnimatedLink>
              </li>
            ))}
            <li>
              <AnimatedLink href={`mailto:${siteConfig.email}`} className="text-[1.02rem] text-paper/85">
                <span className="inline-flex items-center gap-2">
                  <SocialIcon name="email" />
                  {siteConfig.email}
                </span>
              </AnimatedLink>
            </li>
            <li>
              <AnimatedLink href={siteConfig.phone.href} className="text-[1.02rem] text-paper/85">
                <span className="inline-flex items-center gap-2">
                  <SocialIcon name="phone" />
                  {siteConfig.phone.display}
                </span>
              </AnimatedLink>
            </li>
          </ul>
        </div>

        {/* Bottom row, left aligned on purpose: the Alix robot docks bottom
            right, so nothing here can ever sit under it. */}
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
          <a
            href="#top"
            className="group inline-flex min-h-11 items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-5 text-[0.9rem] text-paper/85 backdrop-blur-sm transition-[border-color,box-shadow,color] duration-300 hover:border-blue-400/50 hover:text-paper hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] focus-visible:border-blue-400/60"
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5"
            >
              <path d="M8 13V3M3.75 7.25 8 3l4.25 4.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Back to top
          </a>
          <p className="t-meta text-muted">
            © {new Date().getFullYear()} {siteConfig.shortName}
            <span aria-hidden="true" className="mx-2.5 opacity-40">
              ·
            </span>
            All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
