import { SOLUTIONS } from "@/lib/seo/catalog";
import { indexGraph } from "@/lib/seo/schema";
import { pageMeta } from "@/lib/seo/meta";
import { JsonLd } from "@/components/JsonLd";
import { SubpageShell } from "@/components/seo/SubpageShell";
import { Breadcrumbs } from "@/components/seo/DetailBlocks";

export const metadata = pageMeta({
  title: "Solutions: AI Agents, Mobile Apps, Web, CRM & Marketplaces | Ali Siddiqui",
  description:
    "Five solution pillars by M Ali Siddiqui: AI agents and automation, hybrid mobile apps, custom web and ecommerce, CRM and SaaS dashboards, and delivery, booking and marketplace platforms.",
  path: "/solutions",
});

export default function SolutionsIndex() {
  return (
    <SubpageShell>
      <JsonLd data={indexGraph("solutions")} />
      <div className="shell-wide pb-[clamp(4rem,10vh,7rem)] pt-[clamp(7rem,14vh,9rem)]">
        <div className="mx-auto max-w-[64rem] space-y-8">
          <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Solutions" }]} />
          <h1 className="text-[clamp(2.1rem,5.4vw,4.2rem)] font-medium leading-[1.04] tracking-[-0.045em] text-ink">Solutions</h1>
          <p className="max-w-[44rem] text-[1.05rem] leading-relaxed text-muted-ink">
            What M Ali Siddiqui builds, grouped the way projects arrive: each page answers the main question first, compares the options and links to shipped proof.
          </p>
          <ul className="divide-y divide-[var(--line-paper)] border-y border-[var(--line-paper)]">
            {SOLUTIONS.map((s) => (
              <li key={s.slug}>
                <a href={`/solutions/${s.slug}`} className="group block py-6">
                  <h2 className="text-[clamp(1.3rem,2.4vw,1.9rem)] font-medium tracking-[-0.03em] text-ink transition-colors group-hover:text-accent">{s.title}</h2>
                  <p className="mt-2 max-w-[48rem] text-[0.98rem] leading-relaxed text-muted-ink">{s.metaDescription}</p>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SubpageShell>
  );
}
