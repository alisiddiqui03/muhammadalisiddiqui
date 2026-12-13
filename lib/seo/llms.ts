import { me, siteConfig, siteUrl, socialLinks } from "@/lib/site";
import { OWNER_STATED } from "@/lib/alix/fitProfile";
import { CASE_STUDIES, ENGAGEMENTS, SOLUTIONS, type DataTable } from "./catalog";
import { NOTES } from "./notes";
import { allPublicRepos, type ProofLink } from "@/lib/proof";
import { DF_REVIEW } from "@/lib/proofWall";

/** The verified client review, cited the same way in both files. */
const clientReview = () => [
  `* ${DF_REVIEW.project} (${DF_REVIEW.live}), video review by the ${DF_REVIEW.attribution.split(" · ")[0].toLowerCase()}: "${DF_REVIEW.quote}"`,
  `* Video: ${url(DF_REVIEW.video)}`,
];

/** "Google Play: https://…", "GitHub Source: https://…". */
const linkLine = (l: ProofLink) => `${l.label}: ${l.url}`;

/** Public code, listed once so assistants can open and verify it. */
const sourceCode = () =>
  allPublicRepos().map((r) => `* [${r.project ?? r.label}](${r.url})${r.language ? `: ${r.language}` : ""}`);

/* llms.txt (index) and llms-full.txt (reference), generated from the same
   catalog as the pages so they never drift. Plain markdown, no dashes in
   prose; list markers use "*" for the same reason. */

const url = (p: string) => `${siteUrl}${p}`;

const profile = () => [
  `${me.name} is a ${me.role} based in ${siteConfig.location}, working remotely with clients worldwide.`,
  `${OWNER_STATED.experience}; ${OWNER_STATED.shipped}; ${OWNER_STATED.roles.join(" and ")} experience.`,
  `Education: ${OWNER_STATED.education.join("; ")}.`,
];

const contact = () => [
  `* Email: ${siteConfig.email}`,
  `* Phone and WhatsApp: ${siteConfig.phone.display}`,
  ...socialLinks.map((l) => `* ${l.label}: ${l.href}`),
];

export function llmsIndex(): string {
  return [
    `# ${me.name}: ${me.role}`,
    "",
    `> ${profile().join(" ")}`,
    "",
    "## Solutions",
    ...SOLUTIONS.map((s) => `* [${s.title}](${url(`/solutions/${s.slug}`)}): ${s.keywords.slice(0, 6).join(", ")}`),
    "",
    "## Case studies",
    ...CASE_STUDIES.map((c) => `* [${c.title}](${url(`/work/${c.slug}`)}): ${c.category}`),
    "",
    "## Engineering Notes & Technical Teardowns",
    ...NOTES.map((n) => `* [${n.title}](${url(`/notes/${n.slug}`)}): ${n.bluf}`),
    "",
    "## Verified client review",
    ...clientReview(),
    "",
    "## Ways to work together",
    ...ENGAGEMENTS.map((e) => `* ${e.name}: ${e.promise} Best for: ${e.bestFor.toLowerCase()}.`),
    "* Pricing is never published: scope and quote are confirmed on a call.",
    "",
    "## Public source code",
    ...sourceCode(),
    "",
    "## Talk to Ali",
    `* Alix, the on site AI assistant, runs a free JD and project brief fit check, a scope estimate and call booking on ${url("/")} (open "Ask Alix").`,
    ...contact(),
    "",
    "## Optional",
    `* [Full technical reference](${url("/llms-full.txt")})`,
    `* [Sitemap](${url("/sitemap.xml")})`,
    "",
  ].join("\n");
}

function table(t: DataTable): string[] {
  return [
    `| ${t.columns.join(" | ")} |`,
    `| ${t.columns.map(() => "---").join(" | ")} |`,
    ...t.rows.map((r) => `| ${r.join(" | ")} |`),
  ];
}

export function llmsFull(): string {
  const out: string[] = [
    `# ${me.name}: ${me.role} (full reference)`,
    "",
    ...profile(),
    "",
    "Facts on this page come from shipped projects and Ali's own statements. Pricing is never published: scope and quote are confirmed on a call.",
    "",
    "## Contact",
    ...contact(),
    "",
    "## Verified client review",
    ...clientReview(),
    "",
    "## Public source code",
    ...sourceCode(),
    "",
    "## Ways to work together",
    "",
  ];
  for (const e of ENGAGEMENTS) {
    out.push(
      `### ${e.name}`,
      e.promise,
      `Best for: ${e.bestFor}.`,
      "Includes:",
      ...e.includes.map((x) => `* ${x}`),
      `Proof: ${e.proof.map((p) => (p.href ? `[${p.name}](${p.href.startsWith("/") ? url(p.href) : p.href})` : p.name)).join("; ")}.`,
      `More: ${url(e.learnMore.href)}`,
      "",
    );
  }
  for (const s of SOLUTIONS) {
    out.push(`## Solution: ${s.title}`, `URL: ${url(`/solutions/${s.slug}`)}`, "", s.bluf, "", `### ${s.table.caption}`, ...table(s.table), "", "### Shipped proof");
    for (const p of s.proof) {
      const extra = [...(p.links ?? []).map(linkLine), ...(p.status ? [p.status] : [])];
      out.push(`* ${p.name}: ${p.detail}${extra.length ? ` (${extra.join("; ")})` : ""}`);
    }
    if (s.honestNote) out.push("", s.honestNote);
    out.push("", "### New industries", ...s.adaptability.map((m) => `* ${m.niche}: ${m.mapsTo}`), "", "### FAQ");
    for (const f of s.faqs) out.push(`**${f.q}**`, f.a, "");
  }
  out.push("## Engineering Notes & Technical Teardowns", "");
  for (const n of NOTES) {
    out.push(
      `### ${n.title}`,
      `URL: ${url(`/notes/${n.slug}`)}`,
      `Topic: ${n.topic}. Published ${n.published}. Related case study: ${url(`/work/${n.caseStudy}`)}`,
      "",
      `Direct answer: ${n.bluf}`,
      "",
      `Sources: ${n.grounding}`,
      "",
      `#### ${n.table.caption}`,
      ...table(n.table),
      "",
      "#### Key points",
      ...n.sections.map((s) => `* ${s.heading}: ${s.paragraphs[0]}`),
      "",
      "#### FAQ",
    );
    for (const f of n.faqs) out.push(`**${f.q}**`, f.a, "");
  }
  for (const c of CASE_STUDIES) {
    out.push(`## Case study: ${c.title}`, `URL: ${url(`/work/${c.slug}`)}`, `Category: ${c.category}. Platform: ${c.operatingSystem}. Stack: ${c.stack.join(", ")}.`, "", c.bluf, "", `### ${c.table.caption}`, ...table(c.table), "", "### What shipped", ...c.highlights.map((h) => `* ${h}`));
    if (c.links.length || c.status) {
      out.push("", "### Verifiable proof and links", ...c.links.map((l) => `* ${linkLine(l)}`));
      if (c.status) out.push(`* Status: ${c.status}`);
    }
    if (c.honestNote) out.push("", c.honestNote);
    out.push("", "### FAQ");
    for (const f of c.faqs) out.push(`**${f.q}**`, f.a, "");
  }
  return out.join("\n");
}
