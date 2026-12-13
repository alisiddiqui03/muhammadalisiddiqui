import { notFound } from "next/navigation";
import { CASE_STUDIES, caseStudyBySlug } from "@/lib/seo/catalog";
import { caseStudyGraph } from "@/lib/seo/schema";
import { pageMeta } from "@/lib/seo/meta";
import { JsonLd } from "@/components/JsonLd";
import { SubpageShell } from "@/components/seo/SubpageShell";
import { BookCta, FitCta } from "@/components/seo/FitCta";
import { ProofBar } from "@/components/seo/ProofBar";
import Link from "next/link";
import { NOTES } from "@/lib/seo/notes";
import { Bluf, Breadcrumbs, BulletList, DataTableView, FaqList, MappingList, RelatedLinks, SectionTitle } from "@/components/seo/DetailBlocks";

export const dynamicParams = false;

export function generateStaticParams() {
  return CASE_STUDIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = caseStudyBySlug(slug);
  if (!c) return {};
  return pageMeta({ title: c.metaTitle, description: c.metaDescription, path: `/work/${c.slug}`, keywords: c.keywords, type: "article" });
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = caseStudyBySlug(slug);
  if (!c) notFound();

  return (
    <SubpageShell>
      <JsonLd data={caseStudyGraph(c)} />
      <article className="shell-wide pb-[clamp(4rem,10vh,7rem)] pt-[clamp(7rem,14vh,9rem)]">
        <div className="mx-auto max-w-[64rem] space-y-[clamp(2.5rem,6vh,4rem)]">
          <header className="space-y-5">
            <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Case studies", href: "/work" }, { name: c.name }]} />
            <span className="sticker sticker-lime">{c.category}</span>
            <h1 className="text-[clamp(2.1rem,5.4vw,4.2rem)] font-medium leading-[1.04] tracking-[-0.045em] text-ink">{c.title}</h1>
            <Bluf text={c.bluf} />
            <ProofBar links={c.links} status={c.status} />
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <dt className="t-label text-[0.6rem] text-muted-ink">Platform</dt>
                <dd className="mt-1 text-ink">{c.operatingSystem}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="t-label text-[0.6rem] text-muted-ink">Stack and building blocks</dt>
                <dd className="mt-1.5 flex flex-wrap gap-1.5">
                  {c.stack.map((s) => (
                    <span key={s} className="rounded-full border border-[var(--line-paper)] px-2.5 py-1 text-[0.82rem] text-ink">
                      {s}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-3">
              <FitCta brief={c.fitBrief} label="Check Fit for a Similar Build" />
              <BookCta />
            </div>
          </header>

          <section aria-labelledby="architecture" className="space-y-5">
            <SectionTitle id="architecture">{c.table.caption}</SectionTitle>
            <DataTableView table={c.table} />
          </section>

          <section aria-labelledby="shipped" className="space-y-5">
            <SectionTitle id="shipped">What shipped</SectionTitle>
            <BulletList items={c.highlights} />
            {c.honestNote ? <p className="text-[0.92rem] leading-relaxed text-muted-ink">{c.honestNote}</p> : null}
          </section>

          {NOTES.filter((x) => x.caseStudy === c.slug).map((x) => (
            <Link
              key={x.slug}
              href={`/notes/${x.slug}`}
              className="group block rounded-2xl border border-[var(--line-paper)] bg-frame p-5 transition-colors hover:border-accent sm:p-6"
            >
              <span className="t-label text-[0.6rem] text-accent">Engineering note</span>
              <span className="mt-2 block text-[1.1rem] font-medium leading-snug text-ink group-hover:text-accent">{x.title}</span>
              <span className="mt-1.5 block text-[0.92rem] leading-relaxed text-muted-ink">{x.dek}</span>
            </Link>
          ))}

          <section aria-labelledby="adapt" className="space-y-5">
            <SectionTitle id="adapt">Where this architecture transfers</SectionTitle>
            <MappingList items={c.adaptability} />
          </section>

          <section aria-labelledby="faq" className="space-y-5">
            <SectionTitle id="faq">Frequently asked questions</SectionTitle>
            <FaqList faqs={c.faqs} />
          </section>

          <section aria-labelledby="next" className="space-y-5 rounded-3xl bg-ink p-6 text-paper sm:p-10">
            <h2 id="next" className="text-[clamp(1.5rem,2.6vw,2.2rem)] font-medium leading-tight tracking-[-0.03em]">Building something similar?</h2>
            <p className="max-w-[40rem] text-paper/75">Paste your brief and Alix maps it to this build and Ali&rsquo;s other shipped work, with honest gaps and no fake scores.</p>
            <div className="flex flex-wrap gap-3">
              <FitCta variant="inverse" brief={c.fitBrief} label="Open Fit / Brief Check" />
            </div>
          </section>

          <RelatedLinks solutions={c.related.solutions} work={c.related.work} />
        </div>
      </article>
    </SubpageShell>
  );
}
