import Link from "next/link";
import { CASE_STUDIES } from "@/lib/seo/catalog";
import { indexGraph } from "@/lib/seo/schema";
import { pageMeta } from "@/lib/seo/meta";
import { JsonLd } from "@/components/JsonLd";
import { SubpageShell } from "@/components/seo/SubpageShell";
import { Breadcrumbs } from "@/components/seo/DetailBlocks";

export const metadata = pageMeta({
  title: "Case Studies: Quantiva HQ, Alix, AtCare, TezTar | Ali Siddiqui",
  description:
    "Engineering case studies by M Ali Siddiqui: an AI trading app, a rules first AI sales and fit agent, telemedicine apps with Agora video, and a three role delivery platform.",
  path: "/work",
});

export default function WorkIndex() {
  return (
    <SubpageShell>
      <JsonLd data={indexGraph("work")} />
      <div className="shell-wide pb-[clamp(4rem,10vh,7rem)] pt-[clamp(7rem,14vh,9rem)]">
        <div className="mx-auto max-w-[64rem] space-y-8">
          <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Case studies" }]} />
          <h1 className="text-[clamp(2.1rem,5.4vw,4.2rem)] font-medium leading-[1.04] tracking-[-0.045em] text-ink">Case studies</h1>
          <p className="max-w-[44rem] text-[1.05rem] leading-relaxed text-muted-ink">
            How the hardest builds were solved, and where each architecture transfers. The full project archive lives on the <Link href="/#work" className="underline decoration-accent/50 underline-offset-4 hover:text-ink">home page</Link>.
          </p>
          <ul className="divide-y divide-[var(--line-paper)] border-y border-[var(--line-paper)]">
            {CASE_STUDIES.map((c) => (
              <li key={c.slug}>
                <a href={`/work/${c.slug}`} className="group block py-6">
                  <p className="t-label text-[0.6rem] text-muted-ink">{c.category}</p>
                  <h2 className="mt-1.5 text-[clamp(1.3rem,2.4vw,1.9rem)] font-medium tracking-[-0.03em] text-ink transition-colors group-hover:text-accent">{c.title}</h2>
                  <p className="mt-2 max-w-[48rem] text-[0.98rem] leading-relaxed text-muted-ink">{c.metaDescription}</p>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SubpageShell>
  );
}
