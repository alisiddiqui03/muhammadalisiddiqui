import { me, siteConfig, siteUrl, socialLinks } from "@/lib/site";
import { OWNER_STATED } from "@/lib/alix/fitProfile";
import { CASE_STUDIES, SOLUTIONS, type DataTable } from "./catalog";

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
  ];
  for (const s of SOLUTIONS) {
    out.push(`## Solution: ${s.title}`, `URL: ${url(`/solutions/${s.slug}`)}`, "", s.bluf, "", `### ${s.table.caption}`, ...table(s.table), "", "### Shipped proof");
    out.push(...s.proof.map((p) => `* ${p.name}: ${p.detail}`));
    if (s.honestNote) out.push("", s.honestNote);
    out.push("", "### New industries", ...s.adaptability.map((m) => `* ${m.niche}: ${m.mapsTo}`), "", "### FAQ");
    for (const f of s.faqs) out.push(`**${f.q}**`, f.a, "");
  }
  for (const c of CASE_STUDIES) {
    out.push(`## Case study: ${c.title}`, `URL: ${url(`/work/${c.slug}`)}`, `Category: ${c.category}. Platform: ${c.operatingSystem}. Stack: ${c.stack.join(", ")}.`, "", c.bluf, "", `### ${c.table.caption}`, ...table(c.table), "", "### What shipped", ...c.highlights.map((h) => `* ${h}`));
    if (c.links.length) out.push("", ...c.links.map((l) => `* ${l.label}: ${l.url}`));
    if (c.honestNote) out.push("", c.honestNote);
    out.push("", "### FAQ");
    for (const f of c.faqs) out.push(`**${f.q}**`, f.a, "");
  }
  return out.join("\n");
}
