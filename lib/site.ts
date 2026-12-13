/**
 * Central content configuration.
 *
 * One person, not a company. Everything identifying him lives in `me` below —
 * change those fields and the name and role update everywhere: header, footer,
 * metadata, JSON-LD and form copy.
 *
 * Every value here is taken from the audited content of his previous portfolio
 * (see `portfolio-migration-data/` at the workspace root). Invent nothing: if a
 * fact is not in that audit, it does not belong here.
 */
export const me = {
  /** Full name — introductions, metadata, structured data. */
  name: "M Ali Siddiqui",
  /** The name he goes by on the site: wordmark, footer, About heading. */
  shortName: "M Ali Siddiqui",
  /** The short name in caps, for the header lockup and modal eyebrow. */
  brand: "M ALI SIDDIQUI",
  /** Initials, for the portrait placeholder (his previous site's monogram). */
  initials: "AS",
  role: "Full Stack & AI Developer",
  /** The role split at the ampersand, so headings can break it cleanly. */
  roleParts: ["Full Stack", "AI Developer"],
  /**
   * What he builds, in the terms clients search for. Shown in the hero rail,
   * the hero ring and the footer. The About heading and footer assume three.
   */
  platforms: ["AI Apps", "Hybrid Apps", "Custom Web Apps"],
  /** The About sub heading, one masked line each (keep each under ~21ch). */
  aboutLines: ["Full Stack & AI", "Developer building", "AI apps, hybrid apps,", "web apps & CRMs"],
} as const;

/**
 * Canonical origin — set at deploy time.
 *
 * His previous site declared `https://alisiddiqui.dev`, but the audit could
 * not confirm it is live, so it is not assumed here. Set
 * `NEXT_PUBLIC_SITE_URL` to restore canonical, OpenGraph and JSON-LD URLs.
 */
/** Canonical origin. NEXT_PUBLIC_SITE_URL overrides it (no trailing slash). */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://alisiddiqui.vercel.app").replace(/\/$/, "");

/** "Full Stack Developer & UI/UX Designer · Flutter · React · WordPress" */
export const positioning = `${me.role} · ${me.platforms.join(" · ")}`;

export const siteConfig = {
  name: me.name,
  shortName: me.shortName,
  brand: me.brand,
  tagline: me.role,
  description:
    "M Ali Siddiqui, Full Stack & AI Developer building AI powered apps, hybrid mobile apps for iOS and Android, custom web apps, CRMs and fintech platforms. View the work and get in touch for your next project.",

  /** Sits under the wordmark. */
  discipline: "full stack & ai developer",

  email: "ali.siddiqui0324@gmail.com",

  /** Supplied by him (an Italian mobile, written with the +39 country code). */
  phone: { display: "+39 392 802 3020", href: "tel:+393928023020" },

  responseNote: "I'll try my best to get back to you!",
  availability: "available for hire",

  /* Alix's live status line (chat header and speech bubble). Edit freely:
     it is Ali's own statement of current workload. The second line replaces
     it for the rest of the session once a visitor books a call. */
  alixStatus: {
    open: "Building 2 client apps · Next slot available",
    booked: "Consultation requested",
  },

  location: "Italy",

  /** Profiles. `null` hides a link; every one here was supplied by him. */
  social: {
    github: "https://github.com/alisiddiqui03",
    linkedin: "https://www.linkedin.com/in/alisiddiquidev/" as string | null,
    instagram: "https://www.instagram.com/alisiddiqui.dev/" as string | null,
    whatsapp: "https://wa.me/393928023020" as string | null,
  },

  nav: [
    { label: "Work", href: "#work" },
    { label: "About", href: "#about" },
    { label: "Experience", href: "#experience" },
    { label: "Skills", href: "#skills" },
    { label: "Notes", href: "/notes" },
    { label: "Contact", href: "#contact" },
  ],
} as const;

export type SocialLink = {
  key: "github" | "linkedin" | "instagram" | "whatsapp";
  label: string;
  href: string;
};

const allSocial: Array<Omit<SocialLink, "href"> & { href: string | null }> = [
  { key: "linkedin", label: "LinkedIn", href: siteConfig.social.linkedin },
  { key: "instagram", label: "Instagram", href: siteConfig.social.instagram },
  { key: "github", label: "GitHub", href: siteConfig.social.github },
  { key: "whatsapp", label: "WhatsApp", href: siteConfig.social.whatsapp },
];

/** Social links that actually exist, in display order. */
export const socialLinks: SocialLink[] = allSocial.filter((l): l is SocialLink => Boolean(l.href));

/**
 * Portrait slot.
 *
 * The site is composed around three full-length cut-out figures — Hero,
 * About and Contact. None has been supplied yet, so `hasPortrait` is false
 * and each slot renders a monogram placeholder in the same box, keeping the
 * composition intact.
 *
 * To switch the real figures on: drop the three files below into
 * `public/profile/` (transparent cut-outs, 3:4, ideally 1086×1448) and set
 * `hasPortrait: true`. See `public/profile/README.md`.
 */
export const portrait = {
  hasPortrait: true,
  alt: `${me.name}, ${me.role}`,
  /* One supplied portrait (his collage cut-out, background removed) serves
     About and Contact. The hero slot now holds the AI guide, so `tall` is
     only a fallback. Swap in separate poses later by changing these paths. */
  sources: {
    tall: { src: "/profile/portrait.webp", w: 1100, h: 1469 },
    frame: { src: "/profile/portrait.webp", w: 1100, h: 1469 },
    bust: { src: "/profile/portrait.webp", w: 1100, h: 1469 },
  },
} as const;

/** Share image. Text-only card in the site palette until a portrait exists. */
export const shareImage = {
  src: "/og.png",
  width: 1200,
  height: 630,
} as const;

/** Small true facts, all from the audit. */
export const personalFacts = [
  { k: "Based in", v: "Italy" },
  { k: "Working", v: "Remote" },
  { k: "Building since", v: "2018" },
] as const;

/** Hero ring: how he works, plus the AI angle. */
export const personalityKeywords = ["ai powered", "clean code", "performance", "fast delivery"] as const;

/**
 * About — what he builds, as a scannable two-column list. Every line is
 * drawn from the audited projects and experience; nothing added.
 */
export const specialties = [
  "AI powered apps",
  "AI integrations & automation",
  "Hybrid apps for iOS & Android",
  "Custom web apps",
  "CRM & admin dashboards",
  "SaaS platforms",
  "Fintech & trading apps",
  "Ecommerce platforms",
  "Real time apps & live tracking",
  "Payments (Stripe, PayPal)",
  "API & third party integrations",
  "MVPs for startups",
] as const;

/** One line, not a section — his declared tools plus the core stacks. */
export const tools = [
  "Flutter",
  "Next.js",
  "Node.js",
  "Firebase",
  "AI APIs",
  "PostgreSQL",
  "MongoDB",
  "AWS",
  "Docker",
  "Git",
] as const;

/** Budget bands shown in the enquiry modal. Purely UI copy — edit freely. */
export const budgetBands = [
  "Under $2k",
  "$2k to $5k",
  "$5k to $10k",
  "$10k+",
  "Not sure yet",
] as const;

/** The kinds of work in the audited portfolio. */
export const projectTypes = [
  "AI App",
  "Hybrid Mobile App",
  "Custom Web App",
  "CRM / Dashboard",
  "Ecommerce Store",
  "Something Else",
] as const;
