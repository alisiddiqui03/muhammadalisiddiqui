import { projects } from "@/data/projects";
import { experience } from "@/data/experience";
import { me, siteConfig, specialties, tools, personalFacts } from "@/lib/site";
import { CASE_STUDIES, ENGAGEMENTS, SOLUTIONS, type CaseStudy } from "@/lib/seo/catalog";
import { OWNER_STATED } from "./fitProfile";

/* ==========================================================================
   Everything Alix is allowed to know, built only from the site's own data.
   Nothing here is written by hand about Ali: change data/projects.ts or
   lib/site.ts and Alix's answers follow.
   ========================================================================== */

export type KnownProject = {
  slug: string;
  name: string;
  category: string;
  summary: string;
  description: string;
  features: string[];
  tech: string[];
  links: string[];
  featured: boolean;
};

export const KNOWN_PROJECTS: KnownProject[] = projects.map((p) => ({
  slug: p.slug,
  name: p.name,
  category: p.category,
  summary: p.summary,
  description: p.description,
  features: p.features.slice(0, 5),
  tech: p.tech,
  links: [
    p.links.live ? "live website" : null,
    p.links.playStore ? "Google Play" : null,
    p.links.appStore ? "App Store" : null,
    p.repos?.some((r) => r.public) ? "GitHub" : null,
  ].filter((l): l is string => Boolean(l)),
  featured: p.featured,
}));

/** The order Alix recommends work in: the site's own lead projects first. */
export const BEST_WORK = ["quantiva-hq", "trenndi", "df-detailing", "md-scents", "vendrville"]
  .map((s) => KNOWN_PROJECTS.find((p) => p.slug === s))
  .filter((p): p is KnownProject => Boolean(p));

export const FACTS = {
  name: me.name,
  experience: OWNER_STATED.experience,
  education: OWNER_STATED.education,
  role: me.role,
  location: siteConfig.location,
  working: personalFacts.find((f) => f.k === "Working")?.v ?? "Remote",
  since: personalFacts.find((f) => f.k === "Building since")?.v,
  email: siteConfig.email,
  phone: siteConfig.phone.display,
  whatsapp: siteConfig.social.whatsapp,
  linkedin: siteConfig.social.linkedin,
  github: siteConfig.social.github,
  specialties: [...specialties],
  tools: [...tools],
  focus: experience.map((e) => ({ title: e.title, description: e.description, stack: e.stack })),
};

/** Find a project the visitor named ("quantiva", "md scents", "teztar"). */
export function findProject(text: string): KnownProject | null {
  const t = ` ${text.toLowerCase().replace(/[^a-z0-9&]+/g, " ")} `;
  for (const p of KNOWN_PROJECTS) {
    const full = p.name.toLowerCase().replace(/[^a-z0-9&]+/g, " ").trim();
    const first = full.split(" ")[0];
    const slugWords = p.slug.replace(/-/g, " ");
    if (t.includes(` ${full} `) || t.includes(` ${slugWords} `)) return p;
    if (first.length >= 5 && !["ecommerce", "sports", "smoothies"].includes(first) && t.includes(` ${first} `)) return p;
  }
  return null;
}

/** Projects whose stack mentions a technology. */
export function projectsUsing(tech: string): KnownProject[] {
  const q = tech.toLowerCase();
  return KNOWN_PROJECTS.filter((p) => p.tech.some((x) => x.toLowerCase().includes(q)));
}

/** The grounding block handed to the language model. */
export function knowledgePrompt(): string {
  return JSON.stringify(
    {
      person: FACTS,
      solutions: SOLUTIONS.map((x) => ({ name: x.title, url: `/solutions/${x.slug}`, summary: x.bluf, note: x.honestNote })),
      caseStudies: CASE_STUDIES.map((x) => ({ name: x.title, url: `/work/${x.slug}`, summary: x.bluf, highlights: x.highlights })),
      waysToWorkTogether: ENGAGEMENTS.map((x) => ({ name: x.name, summary: x.promise, bestFor: x.bestFor, includes: x.includes })),
      projects: KNOWN_PROJECTS.map(({ name, category, summary, features, tech, links }) => ({
        name,
        category,
        summary,
        features,
        tech,
        links,
      })),
    },
    null,
    0,
  );
}

/** A case study the visitor named ("atcare", "alix", "teztar", "quantiva"). */
export function findCaseStudy(text: string): CaseStudy | null {
  const t = text.toLowerCase();
  /* Visitors address Alix by name, so only questions about how it works count. */
  const aboutAlix = /\b(how (do|does|did|were) (you|alix)|alix (case study|architecture)|case study|architecture|who (built|made) (you|alix)|built (you|alix))\b/.test(t);
  return (
    CASE_STUDIES.find((c) => {
      if (c.slug === "alix-ai-agent") return /\balix\b/.test(t) && aboutAlix;
      return t.includes(c.name.toLowerCase()) || t.includes(c.slug.split("-")[0]);
    }) ?? null
  );
}

export { SOLUTIONS, CASE_STUDIES };
