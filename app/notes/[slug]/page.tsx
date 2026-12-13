import Link from "next/link";
import { notFound } from "next/navigation";
import { NOTES, noteBySlug, readMinutes } from "@/lib/seo/notes";
import { caseStudyBySlug, solutionBySlug } from "@/lib/seo/catalog";
import { noteGraph } from "@/lib/seo/schema";
import { pageMeta } from "@/lib/seo/meta";
import { me } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { SubpageShell } from "@/components/seo/SubpageShell";
import { FitCta } from "@/components/seo/FitCta";
import { Bluf, Breadcrumbs, DataTableView, FaqList, SectionTitle } from "@/components/seo/DetailBlocks";

export const dynamicParams = false;

export function generateStaticParams() {
  return NOTES.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const n = noteBySlug(slug);
  if (!n) return {};
  return pageMeta({ title: n.metaTitle, description: n.metaDescription, path: `/notes/${n.slug}`, keywords: n.keywords, type: "article" });
}

const dateLabel = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "how-it-is-built" style ids for in page links. */
const anchor = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const n = noteBySlug(slug);
  if (!n) notFound();
  const cs = caseStudyBySlug(n.caseStudy);
  const sol = solutionBySlug(n.solution);
  const others = NOTES.filter((x) => x.slug !== n.slug);

  return (
    <SubpageShell>
      <JsonLd data={noteGraph(n)} />
      <article className="shell-wide pb-[clamp(4rem,10vh,7rem)] pt-[clamp(7rem,14vh,9rem)]">
        <div className="mx-auto max-w-[52rem] space-y-[clamp(2.5rem,6vh,3.5rem)]">
          <header className="space-y-5">
            <Breadcrumbs sep="/" trail={[{ name: "Home", href: "/" }, { name: "Notes", href: "/notes" }, { name: n.title }]} />
            <span className="sticker sticker-accent">{n.topic}</span>
            <h1 className="text-[clamp(1.95rem,4.6vw,3.4rem)] font-medium leading-[1.06] tracking-[-0.04em] text-ink">{n.title}</h1>
            <p className="t-meta flex flex-wrap gap-x-3 gap-y-1 text-[0.7rem] text-muted-ink">
              <span>{me.name}</span>
              <span aria-hidden="true">·</span>
              <time dateTime={n.published}>{dateLabel(n.published)}</time>
              <span aria-hidden="true">·</span>
              <span>{readMinutes(n)} min read</span>
            </p>
            <Bluf label="Direct answer" text={n.bluf} />
            <p className="border-l-2 border-accent/40 pl-4 text-[0.9rem] leading-relaxed text-muted-ink">{n.grounding}</p>
          </header>

          <nav aria-label="In this note" className="rounded-2xl border border-[var(--line-paper)] p-5">
            <p className="t-label text-[0.6rem] text-muted-ink">In this note</p>
            <ol className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2">
              <li>
                <a href="#comparison" className="tap text-[0.92rem] text-ink underline decoration-ink/20 underline-offset-4 hover:text-accent">
                  {n.table.caption}
                </a>
              </li>
              {n.sections.map((s) => (
                <li key={s.heading}>
                  <a href={`#${anchor(s.heading)}`} className="tap text-[0.92rem] text-ink underline decoration-ink/20 underline-offset-4 hover:text-accent">
                    {s.heading}
                  </a>
                </li>
              ))}
              <li>
                <a href="#faq" className="tap text-[0.92rem] text-ink underline decoration-ink/20 underline-offset-4 hover:text-accent">
                  Frequently asked questions
                </a>
              </li>
            </ol>
          </nav>

          <section aria-labelledby="comparison" className="scroll-mt-24 space-y-5">
            <SectionTitle id="comparison">{n.table.caption}</SectionTitle>
            <DataTableView table={n.table} />
          </section>

          {n.sections.map((s) => (
            <section key={s.heading} aria-labelledby={anchor(s.heading)} className="scroll-mt-24 space-y-4">
              <SectionTitle id={anchor(s.heading)}>{s.heading}</SectionTitle>
              {s.paragraphs.map((p) => (
                <p key={p.slice(0, 40)} className="text-[1.03rem] leading-[1.75] text-ink/85">
                  {p}
                </p>
              ))}
              {s.bullets?.length ? (
                <ul className="space-y-2 pt-1">
                  {s.bullets.map((b) => (
                    <li key={b} className="flex gap-3 text-[1rem] leading-relaxed text-ink">
                      <span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      {b}
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}

          <section aria-labelledby="faq" className="scroll-mt-24 space-y-5">
            <SectionTitle id="faq">Frequently asked questions</SectionTitle>
            <FaqList faqs={n.faqs} />
          </section>

          {/* Author proof card */}
          <aside
            aria-label="About the author"
            className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0B1120] p-6 text-white sm:p-9"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.3] [background-image:linear-gradient(rgba(148,163,184,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.12)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(160deg,black,transparent_80%)]"
            />
            <div className="relative">
              <p className="t-meta flex items-center gap-2 text-[0.66rem] text-sky-300">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_2px_rgba(52,211,153,0.6)]" />
                Written by the engineer who built it
              </p>
              <p className="mt-4 text-[clamp(1.3rem,2.2vw,1.7rem)] font-medium leading-tight tracking-[-0.02em]">{me.name}</p>
              <p className="mt-1 text-[0.95rem] text-white/70">{me.role}</p>
              <p className="mt-4 max-w-[38rem] text-[0.95rem] leading-relaxed text-white/75">
                Building something with the same problem? Paste your brief and Alix maps it to this build and Ali&rsquo;s other shipped work, with honest gaps and no fake scores.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <FitCta variant="inverse" brief={n.fitBrief} label="Open Fit / Brief Check" />
                {cs ? (
                  <Link
                    href={`/work/${cs.slug}`}
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-6 text-[0.95rem] font-medium text-white transition-colors hover:border-sky-300 hover:text-sky-300"
                  >
                    Read the {cs.name} case study <span aria-hidden="true">→</span>
                  </Link>
                ) : null}
              </div>
              {sol ? (
                <p className="mt-5 text-[0.88rem] text-white/60">
                  Related solution:{" "}
                  <Link href={`/solutions/${sol.slug}`} className="tap text-white underline decoration-white/30 underline-offset-4 hover:text-sky-300">
                    {sol.name}
                  </Link>
                </p>
              ) : null}
            </div>
          </aside>

          {others.length ? (
            <nav aria-label="More notes" className="space-y-3">
              <p className="t-label text-[0.6rem] text-muted-ink">More engineering notes</p>
              <ul className="space-y-2">
                {others.map((o) => (
                  <li key={o.slug}>
                    <Link
                      href={`/notes/${o.slug}`}
                      className="group flex items-baseline justify-between gap-4 border-b border-[var(--line-paper)] py-2.5 text-ink transition-colors hover:text-accent"
                    >
                      <span>{o.title}</span>
                      <span aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-0.5">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>
      </article>
    </SubpageShell>
  );
}
