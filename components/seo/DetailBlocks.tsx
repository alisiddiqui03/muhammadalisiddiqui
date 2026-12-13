import type { DataTable, Faq, Mapping, Proof } from "@/lib/seo/catalog";
import { CASE_STUDIES, SOLUTIONS } from "@/lib/seo/catalog";
import { ProofLinks } from "@/components/proof/ProofLinks";

/* Server rendered building blocks for solution and case study pages. Every
   piece is plain semantic HTML (nav, table, dl, details) so search engines
   and AI answer engines can extract it without running scripts. */

export function Breadcrumbs({ trail, sep = "›" }: { trail: Array<{ name: string; href?: string }>; sep?: string }) {
  return (
    <nav aria-label="Breadcrumb" className="t-label text-[0.62rem] text-muted-ink">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {trail.map((t, i) => (
          <li key={t.name} className="flex items-center gap-2">
            {i > 0 ? <span aria-hidden="true">{sep}</span> : null}
            {t.href ? (
              <a href={t.href} className="tap transition-colors hover:text-ink">
                {t.name}
              </a>
            ) : (
              <span aria-current="page" className="text-ink">
                {t.name}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Bluf({ text, label = "Bottom line" }: { text: string; label?: string }) {
  return (
    <section aria-label={label} className="rounded-2xl border border-[var(--line-paper)] bg-frame p-5 sm:p-7">
      <p className="t-label text-[0.6rem] text-accent">{label}</p>
      <p className="mt-2 text-[clamp(1.05rem,1.6vw,1.3rem)] leading-relaxed tracking-[-0.01em] text-ink">{text}</p>
    </section>
  );
}

export function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="text-[clamp(1.5rem,2.6vw,2.2rem)] font-medium leading-tight tracking-[-0.03em] text-ink">
      {children}
    </h2>
  );
}

export function DataTableView({ table }: { table: DataTable }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[var(--line-paper)]">
      <table className="w-full min-w-[34rem] border-collapse text-left text-[0.9rem] leading-snug md:min-w-0">
        <caption className="sr-only">{table.caption}</caption>
        <thead className="bg-ink/[0.04]">
          <tr>
            {table.columns.map((c) => (
              <th key={c} scope="col" className="t-label px-4 py-3 text-[0.6rem] font-normal text-muted-ink">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r) => (
            <tr key={r[0]} className="border-t border-[var(--line-paper)] align-top">
              {r.map((cell, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="px-4 py-3 font-medium text-ink">
                    {cell}
                  </th>
                ) : (
                  <td key={i} className="px-4 py-3 text-muted-ink">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ProofList({ items }: { items: Proof[] }) {
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {items.map((p) => (
        <li key={p.name} className="flex flex-col rounded-2xl border border-[var(--line-paper)] p-5">
          <p className="font-medium text-ink">
            {p.href ? (
              <a href={p.href} className="underline decoration-accent/50 underline-offset-4 transition-colors hover:text-accent">
                {p.name}
              </a>
            ) : (
              p.name
            )}
          </p>
          <p className="mt-1.5 text-[0.92rem] leading-relaxed text-muted-ink">{p.detail}</p>
          <ProofLinks
            links={p.links ?? []}
            status={p.status}
            size="sm"
            label={`${p.name} proof links`}
            className="mt-auto pt-4"
          />
        </li>
      ))}
    </ul>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((h) => (
        <li key={h} className="flex gap-3 text-[0.98rem] leading-relaxed text-ink">
          <span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
          {h}
        </li>
      ))}
    </ul>
  );
}

export function MappingList({ items }: { items: Mapping[] }) {
  return (
    <dl className="divide-y divide-[var(--line-paper)] rounded-2xl border border-[var(--line-paper)]">
      {items.map((m) => (
        <div key={m.niche} className="grid grid-cols-1 gap-1 px-5 py-4 sm:grid-cols-[12rem_1fr] sm:gap-6">
          <dt className="font-medium text-ink">{m.niche}</dt>
          <dd className="text-[0.95rem] leading-relaxed text-muted-ink">{m.mapsTo}</dd>
        </div>
      ))}
    </dl>
  );
}

export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="divide-y divide-[var(--line-paper)] border-y border-[var(--line-paper)]">
      {faqs.map((f, i) => (
        <details key={f.q} className="group py-1" open={i === 0}>
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[1.05rem] font-medium leading-snug text-ink [&::-webkit-details-marker]:hidden">
            <h3 className="min-w-0">{f.q}</h3>
            <span aria-hidden="true" className="text-xl text-muted-ink transition-transform duration-300 group-open:rotate-45">+</span>
          </summary>
          <p className="pb-4 pr-8 text-[0.98rem] leading-relaxed text-muted-ink">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function RelatedLinks({ solutions, work }: { solutions: string[]; work: string[] }) {
  const sol = SOLUTIONS.filter((s) => solutions.includes(s.slug));
  const cs = CASE_STUDIES.filter((c) => work.includes(c.slug));
  return (
    <nav aria-label="Related" className="grid grid-cols-1 gap-8 md:grid-cols-2">
      {sol.length ? (
        <div>
          <p className="t-label text-[0.6rem] text-muted-ink">Related solutions</p>
          <ul className="mt-3 space-y-2">
            {sol.map((s) => (
              <li key={s.slug}>
                <a href={`/solutions/${s.slug}`} className="group flex items-baseline justify-between gap-4 border-b border-[var(--line-paper)] py-2.5 text-ink transition-colors hover:text-accent">
                  <span>{s.title}</span>
                  <span aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-0.5">→</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {cs.length ? (
        <div>
          <p className="t-label text-[0.6rem] text-muted-ink">Related case studies</p>
          <ul className="mt-3 space-y-2">
            {cs.map((c) => (
              <li key={c.slug}>
                <a href={`/work/${c.slug}`} className="group flex items-baseline justify-between gap-4 border-b border-[var(--line-paper)] py-2.5 text-ink transition-colors hover:text-accent">
                  <span>{c.title}</span>
                  <span aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-0.5">→</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </nav>
  );
}
