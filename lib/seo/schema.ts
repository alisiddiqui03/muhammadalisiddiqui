import { me, siteConfig, siteUrl, shareImage, socialLinks } from "@/lib/site";
import { OWNER_STATED } from "@/lib/alix/fitProfile";
import { CASE_STUDIES, SOLUTIONS, type CaseStudy, type Faq, type Solution } from "./catalog";
import { allPublicRepos, type ProofLink } from "@/lib/proof";
import { NOTES, noteWordCount, type Note } from "./notes";

/* ==========================================================================
   JSON-LD knowledge graph. One Person and one ProfessionalService with an
   OfferCatalog of the five solution pillars, linked by @id so detail pages
   can reference them instead of repeating them.
   ========================================================================== */

export const abs = (path: string) => new URL(path, siteUrl).toString();
const PERSON_ID = `${siteUrl}/#person`;
const SERVICE_ID = `${siteUrl}/#service`;
const WEBSITE_ID = `${siteUrl}/#website`;

export function siteGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: siteUrl,
        name: siteConfig.name,
        inLanguage: "en",
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: me.name,
        alternateName: ["Ali Siddiqui", "Muhammad Ali Siddiqui"],
        url: siteUrl,
        image: abs(shareImage.src),
        jobTitle: me.role,
        description: siteConfig.description,
        email: `mailto:${siteConfig.email}`,
        telephone: siteConfig.phone.display,
        address: { "@type": "PostalAddress", addressCountry: "IT" },
        alumniOf: { "@type": "CollegeOrUniversity", name: "University of Catania" },
        hasCredential: OWNER_STATED.education.map((e) => ({ "@type": "EducationalOccupationalCredential", name: e })),
        sameAs: socialLinks.map((l) => l.href),
        /* Public source code Ali authored: verifiable, openable proof. */
        subjectOf: allPublicRepos().map((r) => ({ "@id": `${r.url}#code` })),
        knowsAbout: [
          "AI agents", "Retrieval augmented generation", "LLM integration", "Workflow automation", "Flutter",
          "Hybrid mobile app development", "iOS", "Android", "Next.js", "React", "TypeScript", "Node.js", "Python",
          "WordPress", "WooCommerce", "Shopify", "Custom CRM development", "SaaS", "Stripe", "Agora", "Firebase",
          "PostgreSQL", "MongoDB",
        ],
        worksFor: { "@id": SERVICE_ID },
      },
      {
        "@type": "ProfessionalService",
        "@id": SERVICE_ID,
        name: `${me.name}, ${me.role}`,
        url: siteUrl,
        image: abs(shareImage.src),
        description: siteConfig.description,
        email: siteConfig.email,
        telephone: siteConfig.phone.display,
        founder: { "@id": PERSON_ID },
        address: { "@type": "PostalAddress", addressCountry: "IT" },
        areaServed: "Worldwide",
        knowsLanguage: ["en"],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Solutions",
          itemListElement: SOLUTIONS.map((s, i) => ({
            "@type": "Offer",
            position: i + 1,
            itemOffered: { "@id": `${abs(`/solutions/${s.slug}`)}#service` },
          })),
        },
      },
      ...SOLUTIONS.map(serviceNode),
      ...allPublicRepos().map((r) => codeNode(r)),
    ],
  };
}

/** A public repository as SoftwareSourceCode, authored by Ali. */
function codeNode(r: ProofLink, appId?: string) {
  return {
    "@type": "SoftwareSourceCode",
    "@id": `${r.url}#code`,
    name: r.project ?? r.label,
    codeRepository: r.url,
    url: r.url,
    ...(r.language ? { programmingLanguage: r.language } : {}),
    author: { "@id": PERSON_ID },
    ...(appId ? { targetProduct: { "@id": appId } } : {}),
  };
}

function serviceNode(s: Solution) {
  return {
    "@type": "Service",
    "@id": `${abs(`/solutions/${s.slug}`)}#service`,
    name: s.title,
    serviceType: s.serviceType,
    description: s.bluf,
    url: abs(`/solutions/${s.slug}`),
    provider: { "@id": PERSON_ID },
    areaServed: "Worldwide",
    keywords: s.keywords.join(", "),
  };
}

function faqNode(url: string, faqs: Faq[]) {
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

function breadcrumbNode(url: string, trail: Array<{ name: string; path: string }>) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: abs(t.path) })),
  };
}

export function solutionGraph(s: Solution) {
  const url = abs(`/solutions/${s.slug}`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      serviceNode(s),
      faqNode(url, s.faqs),
      breadcrumbNode(url, [
        { name: "Home", path: "/" },
        { name: "Solutions", path: "/solutions" },
        { name: s.name, path: `/solutions/${s.slug}` },
      ]),
    ],
  };
}

export function caseStudyGraph(c: CaseStudy) {
  const url = abs(`/work/${c.slug}`);
  const store = c.links.find((l) => l.kind === "play" || l.kind === "ios" || l.kind === "live");
  const repos = c.links.filter((l) => l.kind === "github");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": c.operatingSystem === "Web" ? "WebApplication" : "SoftwareApplication",
        "@id": `${url}#app`,
        name: c.name,
        description: c.bluf,
        applicationCategory: c.appCategory,
        operatingSystem: c.operatingSystem,
        url: store?.url ?? url,
        ...(c.links.length ? { sameAs: c.links.map((l) => l.url) } : {}),
        ...(repos.length ? { subjectOf: repos.map((r) => ({ "@id": `${r.url}#code` })) } : {}),
        author: { "@id": PERSON_ID },
        creator: { "@id": PERSON_ID },
        keywords: c.keywords.join(", "),
      },
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: c.title,
        description: c.metaDescription,
        url,
        author: { "@id": PERSON_ID },
        about: { "@id": `${url}#app` },
        image: abs(shareImage.src),
      },
      ...repos.map((r) => codeNode(r, `${url}#app`)),
      faqNode(url, c.faqs),
      breadcrumbNode(url, [
        { name: "Home", path: "/" },
        { name: "Case studies", path: "/work" },
        { name: c.name, path: `/work/${c.slug}` },
      ]),
    ],
  };
}

export function indexGraph(kind: "solutions" | "work") {
  const items = kind === "solutions" ? SOLUTIONS.map((s) => ({ name: s.title, path: `/solutions/${s.slug}` })) : CASE_STUDIES.map((c) => ({ name: c.title, path: `/work/${c.slug}` }));
  const url = abs(`/${kind}`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        "@id": `${url}#list`,
        itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: abs(it.path) })),
      },
      breadcrumbNode(url, [
        { name: "Home", path: "/" },
        { name: kind === "solutions" ? "Solutions" : "Case studies", path: `/${kind}` },
      ]),
    ],
  };
}

/* ------------------------------------------------------------ notes */

export function notesIndexGraph() {
  const url = abs("/notes");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#collection`,
        url,
        name: "Engineering Notes",
        description: "Architecture breakdowns from shipped production systems by M Ali Siddiqui.",
        author: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        hasPart: NOTES.map((n) => ({ "@id": `${abs(`/notes/${n.slug}`)}#article` })),
        mainEntity: {
          "@type": "ItemList",
          itemListElement: NOTES.map((n, i) => ({ "@type": "ListItem", position: i + 1, name: n.title, url: abs(`/notes/${n.slug}`) })),
        },
      },
      breadcrumbNode(url, [
        { name: "Home", path: "/" },
        { name: "Notes", path: "/notes" },
      ]),
    ],
  };
}

export function noteGraph(n: Note) {
  const url = abs(`/notes/${n.slug}`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${url}#article`,
        headline: n.title,
        description: n.metaDescription,
        abstract: n.bluf,
        url,
        mainEntityOfPage: url,
        datePublished: n.published,
        dateModified: n.modified,
        inLanguage: "en",
        articleSection: n.topic,
        keywords: n.keywords.join(", "),
        wordCount: noteWordCount(n),
        proficiencyLevel: "Expert",
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        image: abs(shareImage.src),
        isPartOf: { "@id": `${abs("/notes")}#collection` },
        about: { "@id": `${abs(`/work/${n.caseStudy}`)}#app` },
        mentions: [{ "@id": `${abs(`/solutions/${n.solution}`)}#service` }],
      },
      faqNode(url, n.faqs),
      breadcrumbNode(url, [
        { name: "Home", path: "/" },
        { name: "Notes", path: "/notes" },
        { name: n.title, path: `/notes/${n.slug}` },
      ]),
    ],
  };
}
