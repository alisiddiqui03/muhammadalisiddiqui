import type { ProofLink } from "@/lib/proof";
import { ProofLinks } from "@/components/proof/ProofLinks";

/**
 * "Verifiable Proof & Links": sits right under a case study's bottom line so
 * the first thing after the claim is a way to check it. Renders the live
 * site, store listings, public repositories, or the honest status pill.
 */
export function ProofBar({ links, status }: { links: ProofLink[]; status?: string }) {
  if (!links.length && !status) return null;
  return (
    <section
      aria-labelledby="proof-bar"
      className="flex flex-col gap-3 rounded-2xl border border-[var(--line-paper)] p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5"
    >
      <h2 id="proof-bar" className="t-label shrink-0 text-[0.6rem] text-muted-ink">
        Verifiable Proof &amp; Links
      </h2>
      <ProofLinks links={links} status={status} label="Verifiable proof and links" />
    </section>
  );
}
