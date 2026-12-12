import { notFound } from "next/navigation";
import { SOLUTIONS, solutionBySlug } from "@/lib/seo/catalog";
import { solutionGraph } from "@/lib/seo/schema";
import { pageMeta } from "@/lib/seo/meta";
import { JsonLd } from "@/components/JsonLd";
import { SubpageShell } from "@/components/seo/SubpageShell";
import { BookCta, FitCta } from "@/components/seo/FitCta";
import { Bluf, Breadcrumbs, DataTableView, FaqList, MappingList, ProofList, RelatedLinks, SectionTitle } from "@/components/seo/DetailBlocks";

export const dynamicParams = false;

export function generateStaticParams() {
  return SOLUTIONS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = solutionBySlug(slug);
  if (!s) return {};
  return pageMeta({ title: s.metaTitle, description: s.metaDescription, path: `/solutions/${s.slug}`, keywords: s.keywords });
}

export default async function SolutionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = solutionBySlug(slug);
  if (!s) notFound();

  return (
    <SubpageShell>
      <JsonLd data={solutionGraph(s)} />
      <article className="shell-wide pb-[clamp(4rem,10vh,7rem)] pt-[clamp(7rem,14vh,9rem)]">
        <div className="mx-auto max-w-[64rem] space-y-[clamp(2.5rem,6vh,4rem)]">
          <header className="space-y-5">
            <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Solutions", href: "/solutions" }, { name: s.name }]} />
            <span className="sticker sticker-accent">Solution</span>
            <h1 className="text-[clamp(2.1rem,5.4vw,4.2rem)] font-medium leading-[1.04] tracking-[-0.045em] text-ink">{s.title}</h1>
            <Bluf text={s.bluf} />
            <div className="flex flex-wrap gap-3">
              <FitCta brief={s.fitBrief} label="Check Your Project Fit" />
              <BookCta />
            </div>
          </header>

          <section aria-labelledby="compare" className="space-y-5">
            <SectionTitle id="compare">{s.table.caption}</SectionTitle>
            <DataTableView table={s.table} />
          </section>

          <section aria-labelledby="proof" className="space-y-5">
            <SectionTitle id="proof">Shipped proof</SectionTitle>
            <ProofList items={s.proof} />
            {s.honestNote ? <p className="text-[0.92rem] leading-relaxed text-muted-ink">{s.honestNote}</p> : null}
          </section>

          <section aria-labelledby="adapt" className="space-y-5">
            <SectionTitle id="adapt">New industry? How the architecture transfers</SectionTitle>
            <p className="max-w-[44rem] text-[0.98rem] leading-relaxed text-muted-ink">
              A niche can be new to Ali&rsquo;s listed builds while its building blocks are not. Here is how this capability maps to other industries; the domain specifics are mapped together in discovery.
            </p>
            <MappingList items={s.adaptability} />
          </section>

          <section aria-labelledby="faq" className="space-y-5">
            <SectionTitle id="faq">Frequently asked questions</SectionTitle>
            <FaqList faqs={s.faqs} />
          </section>

          <section aria-labelledby="next" className="space-y-5 rounded-3xl bg-ink p-6 text-paper sm:p-10">
            <h2 id="next" className="text-[clamp(1.5rem,2.6vw,2.2rem)] font-medium leading-tight tracking-[-0.03em]">See how your project maps</h2>
            <p className="max-w-[40rem] text-paper/75">Paste a brief or job description and Alix maps it to Ali&rsquo;s real shipped work, with honest gaps and no fake scores.</p>
            <div className="flex flex-wrap gap-3">
              <FitCta variant="inverse" brief={s.fitBrief} label="Open Fit / Brief Check" />
            </div>
          </section>

          <RelatedLinks solutions={s.related.solutions} work={s.related.work} />
        </div>
      </article>
    </SubpageShell>
  );
}
