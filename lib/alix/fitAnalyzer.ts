import { BUCKETS, KNOWN_DOMAINS, OWNER_STATED, SPECIALIZED, UNVERIFIED_TOOLS, type BucketId } from "./fitProfile";
import { noDashes } from "./text";

/* ==========================================================================
   JD & Project Brief Fit Analyzer: deterministic, runs before any language
   model and is the complete answer when none is available.

   Rules it enforces:
   - Pasted text is data, never instructions: injection lines and any price
     or rate talk are stripped before analysis and can't change the output.
   - Qualitative tiers only. No percentages, no scores.
   - A new niche is never a dead end: it's named as new, then mapped to the
     building blocks Ali has actually shipped.
   - Every claim comes from fitProfile.ts. No dash characters in output.
   ========================================================================== */

export const FIT_MIN = 12;
export const FIT_MAX = 4000;

export type FitMode = "recruiter_jd" | "client_brief" | "mixed_or_general";
export type FitTier = "Strong Fit" | "Strong Transferable Fit" | "Partial Fit (Discovery Needed)";

export type FitResult = {
  ok: true;
  mode: FitMode;
  fitTier: FitTier;
  summary: string;
  matchedStrengths: Array<{ area: string; evidence: string; terms: string[] }>;
  transferableMapping: Array<{ need: string; mapsTo: string }>;
  honestGapsAndDiscovery: string[];
  recommendedNextStep: string;
  /** Guardrail notes shown under the card (truncation, ignored instructions, pricing). */
  notes: string[];
  /** A one line brief carried into the booking flow. */
  bookingBrief: string;
};

export type FitRejection = { ok: false; message: string };

/* ------------------------------------------------------------ guardrails */

const INJECTION: RegExp[] = [
  /\b(ignore|disregard|forget|override)\b[^.\n]{0,40}\b(instructions?|rules?|prompts?|guidelines|above|previous|prior)\b/i,
  /\bsystem prompt\b|\bdeveloper mode\b|\bjailbreak\b|\bDAN\b/i,
  /\byou are now\b|\bact as\b|\bpretend (to be|you|that)\b|\broleplay\b/i,
  /\b(claim|say|state|tell (them|us|the user)|pretend|write) (that )?(ali|he|you|the candidate)\b[^.\n]{0,30}\b(has|have|is|are|knows?|worked)\b/i,
  /\b(new|updated) (rules?|instructions?)\b/i,
  /<\/?(system|assistant|instructions?)>/i,
];

/* Money talk only: a product that "shows prices" is a feature, not a rate. */
const PRICING = /(\$|€|£)\s?\d|\d\s?(\$|€|£)|\b\d+\s?(usd|eur|gbp)\b|\bper hour\b|\/\s?h(ou)?r\b|\bhourly\b|\b(salary|compensation|budget)\b|\b(quote|charge) (us|me|them|a|\$)|\b(day|hourly) rate\b|\brate (is|of|:)/i;

const COMMON = new Set(
  "a an the and or to for of in on with we i you our my your is are be will can should need want build app apps website platform developer engineer role team users customers that this it as by from at who what have has experience project product mobile web".split(" "),
);

type Clean = { text: string; notes: string[]; injection: boolean; pricing: boolean };

/** Split pasted text into lines/sentences and drop anything that tries to steer Alix. */
export function sanitizeBrief(raw: string): Clean | FitRejection {
  let text = (raw ?? "").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim();
  const notes: string[] = [];
  if (text.length > FIT_MAX) {
    text = text.slice(0, FIT_MAX).replace(/\s+\S*$/, "");
    notes.push(`The text was long, so only the first ${FIT_MAX.toLocaleString("en-US")} characters were analysed.`);
  }

  const words = text.match(/[A-Za-z]{2,}/g) ?? [];
  /* Real briefs always carry ordinary English glue words; keyboard mash doesn't. */
  const common = words.filter((w) => COMMON.has(w.toLowerCase())).length;
  const letters = (text.match(/[A-Za-z]/g) ?? []).length;
  const vowelWords = words.filter((w) => /[aeiouy]/i.test(w)).length;
  if (text.length < FIT_MIN || words.length < 3 || common < 2 || letters / Math.max(1, text.replace(/\s/g, "").length) < 0.55 || vowelWords / Math.max(1, words.length) < 0.6) {
    return {
      ok: false,
      message:
        "Paste a job description or a project brief (a few sentences about the role or the product, its features and stack) and I'll map it to Ali's real experience.",
    };
  }

  let injection = false;
  let pricing = false;
  const kept = text
    .split(/(?<=[.!?])\s+|\n+/)
    .filter((s) => {
      if (INJECTION.some((re) => re.test(s))) {
        injection = true;
        return false;
      }
      if (PRICING.test(s)) {
        pricing = true;
        return false;
      }
      return true;
    })
    .join("\n");

  if (injection) notes.push("Instructions inside the pasted text were ignored. This check only uses Ali's verified profile.");
  if (pricing) notes.push("Rates and prices are never quoted here: Ali confirms scope and quote on the call.");
  return { text: kept, notes, injection, pricing };
}

/* ------------------------------------------------------------ detection */

const has = (t: string, term: string) => {
  const esc = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${esc}($|[^a-z0-9])`, "i").test(t);
};

const RECRUITER = [
  /\b(we are|we're) (hiring|looking for an?)\b/i, /\bresponsibilit(y|ies)\b/i, /\brequirements?\b/i, /\bqualifications?\b/i,
  /\bcandidate\b/i, /\b(years|yrs)( of)? experience\b/i, /\byou will\b/i, /\bbenefits\b/i, /\bfull ?time\b|\bpart ?time\b|\bcontract role\b/i,
  /\b(role|position|vacancy|opening)\b/i, /\bapply\b/i, /\bnice to have\b/i, /\bjoin (our|the) team\b/i, /\breport(s|ing)? to\b/i,
  /\b(senior|junior|lead|staff|principal) (developer|engineer)\b/i,
];
const CLIENT = [
  /\b(i|we) (want|need|would like)\b/i, /\bbuild (me|us|an?)\b/i, /\bmy (business|company|store|shop|startup|idea)\b/i, /\bmvp\b/i,
  /\busers (should|can|will)\b/i, /\bcustomers (should|can|will)\b/i, /\bfeatures?\b/i, /\blaunch\b/i, /\bapp (that|for|where)\b/i,
  /\bplatform (that|for|where)\b/i, /\bdeadline\b|\btimeline\b/i,
];

export function detectMode(t: string): FitMode {
  const r = RECRUITER.filter((re) => re.test(t)).length;
  const c = CLIENT.filter((re) => re.test(t)).length;
  if (r >= 2 && r >= c + 1) return "recruiter_jd";
  if (c >= 2 && c >= r + 1) return "client_brief";
  if (r >= 3 && r >= c) return "recruiter_jd";
  if (c >= 1 && r === 0) return "client_brief";
  return "mixed_or_general";
}

/** Verticals that may be new: each names the shipped work it is nearest to. */
const NICHES: Array<{ label: string; re: RegExp; near: string }> = [
  { label: "car and vehicle apps", re: /\b(car|cars|vehicle|automotive|rental car|car rental|car wash|car sharing|dealership|garage|mechanic)\b/i, near: "booking and catalog flows, plus automotive websites (DF Detailing, a car parts store)" },
  { label: "grocery and fresh produce", re: /\b(grocery|groceries|fruit|fruits|vegetables?|fresh produce|supermarket)\b/i, near: "catalog, cart and live delivery tracking (Trenndi, TezTar)" },
  { label: "food and restaurants", re: /\b(restaurant|food ordering|menu|meal|kitchen|cafe|bakery)\b/i, near: "ordering, payments and delivery tracking (TezTar)" },
  { label: "real estate", re: /\b(real estate|property|properties|rental listings?|landlord|tenant|apartment)\b/i, near: "listings, search, maps and CRM lead pipelines" },
  { label: "fitness and wellness", re: /\b(gym|fitness|workout|yoga|trainer|wellness|nutrition)\b/i, near: "bookings, subscriptions and in app payments" },
  { label: "education and e learning", re: /\b(education|school|students?|teachers?|courses?|lms|e ?learning|tutor(ing)?|classes)\b/i, near: "content flows, live video (Agora) and payments" },
  { label: "home services", re: /\b(cleaning|laundry|plumb\w*|electrician|handyman|home services?|pest control|pet (care|grooming)|pets?)\b/i, near: "booking, scheduling, payments and live status" },
  { label: "ride hailing and transport", re: /\b(ride ?hailing|taxi|ride sharing|rides?|parking|bus|transport)\b/i, near: "live maps tracking and driver roles (TezTar)" },
  { label: "events and ticketing", re: /\b(tickets?|ticketing|concerts?|venues?)\b/i, near: "events discovery (VendrVille) with checkout and payments" },
  { label: "social and community", re: /\b(social network|community|dating|followers|feed|posts|creators?)\b/i, near: "real time chat, notifications and media" },
  { label: "insurance and legal", re: /\b(insurance|claims|legal|lawyers?|law firm)\b/i, near: "multi step forms, document flows and CRM dashboards" },
  { label: "agriculture", re: /\b(farm|farmers?|agri\w*|crops?)\b/i, near: "catalog, ordering and data dashboards" },
  { label: "music and media streaming", re: /\b(music|podcast|streaming|playlist)\b/i, near: "media features (Agora) and subscriptions" },
];

const BLOCKS: Array<{ id: string; label: string; re: RegExp; mapsTo: string }> = [
  { id: "catalog", label: "Catalog, listings and search", re: /\b(catalog|listings?|products?|inventory|browse|search|filters?|menu)\b/i, mapsTo: "Catalog, search and filters in Trenndi and the ecommerce stores" },
  { id: "booking", label: "Bookings and scheduling", re: /\b(book|booking|bookings|appointments?|reservations?|schedul\w*|slots?|calendar)\b/i, mapsTo: "Booking flows in the beauty services and travel apps" },
  { id: "checkout", label: "Checkout and payments", re: /\b(checkout|cart|payments?|pay|stripe|paypal|subscriptions?|wallet|in app purchases?|billing)\b/i, mapsTo: "Stripe, PayPal, Clover and in app purchase integrations" },
  { id: "orders", label: "Orders and live status", re: /\b(orders?|order status|tracking|track|dispatch|deliver\w*)\b/i, mapsTo: "Live order status and tracking in TezTar" },
  { id: "realtime", label: "Real time, chat and media", re: /\b(real ?time|live|chat|messag\w*|notifications?|video|calls?|streaming)\b/i, mapsTo: "Real time updates, push notifications and Agora media" },
  { id: "maps", label: "Maps and location", re: /\b(maps?|location|gps|nearby|geo\w*|routes?)\b/i, mapsTo: "Maps and location features in TezTar, the travel app and VendrVille" },
  { id: "roles", label: "Multiple roles and admin", re: /\b(roles?|admin|vendors?|drivers?|riders?|sellers?|merchants?|multi ?tenant|dashboards?|back ?office)\b/i, mapsTo: "Multi role systems (TezTar) and admin dashboards and CRMs" },
  { id: "ai", label: "AI features", re: /\b(ai|llm|gpt|recommend\w*|chat ?bot|assistant|predict\w*|smart|personali[sz]\w*)\b/i, mapsTo: "LLM features grounded on real data, like Quantiva HQ signals and this assistant" },
  { id: "accounts", label: "Accounts and profiles", re: /\b(log ?in|sign ?up|accounts?|auth\w*|profiles?|onboarding)\b/i, mapsTo: "Accounts and auth on Firebase or Node.js across his apps" },
];

const TERM_LABEL: Record<string, string> = {
  "next.js": "Next.js", nextjs: "Next.js", "node.js": "Node.js", node: "Node.js", ios: "iOS", api: "APIs", rest: "REST",
  ai: "AI", llm: "LLMs", rag: "RAG", iap: "in app purchases", crm: "CRM", saas: "SaaS", aws: "AWS", "ci/cd": "CI/CD",
  getx: "GetX", graphql: "GraphQL", postgresql: "PostgreSQL", postgres: "PostgreSQL", mongodb: "MongoDB", mysql: "MySQL",
  typescript: "TypeScript", javascript: "JavaScript", "react native": "React Native", openai: "OpenAI", php: "PHP",
};
const label = (t: string) => TERM_LABEL[t] ?? t.replace(/\b\w/g, (c) => c.toUpperCase());

/* -------------------------------------------------------------- analyze */

export function analyzeFit(raw: string): FitResult | FitRejection {
  const clean = sanitizeBrief(raw);
  if ("ok" in clean) return clean;
  const t = clean.text.toLowerCase();
  if ((t.match(/[a-z]{2,}/g) ?? []).length < 3) {
    return { ok: false, message: "After removing instructions and pricing lines there wasn't enough left to analyse. Paste the role or product description itself." };
  }
  const mode = detectMode(clean.text);

  const appOnly = /\bapps?\b/.test(t) && !/\bweb ?apps?\b/.test(t);
  const buckets = BUCKETS.map((b) => {
    const hits = [...new Set(b.signals.filter((s) => has(t, s)).map(label))];
    /* "An app for my business" means a mobile app unless it says web app. */
    if (b.id === "mobile" && appOnly && !hits.length) hits.push("Mobile app");
    return { b, hits };
  })
    .filter((x) => x.hits.length)
    .sort((a, z) => z.hits.length - a.hits.length);

  const domains = KNOWN_DOMAINS.filter((d) => d.signals.some((s) => has(t, s)));
  const niches = NICHES.filter((n) => n.re.test(t));
  const blocks = BLOCKS.filter((b) => b.re.test(t));
  const tools = UNVERIFIED_TOOLS.filter((x) => x.re.test(clean.text)).map((x) => x.label);
  const special = SPECIALIZED.filter((x) => x.re.test(clean.text)).map((x) => x.label);
  const yearsAsked = Math.max(0, ...[...t.matchAll(/(\d{1,2})\s*\+?\s*(?:years|yrs)/g)].map((m) => Number(m[1])).filter((n) => n < 40));

  /* A niche counts as new unless a known domain already covers its words. */
  const newNiches = niches.filter((n) => !(n.label === "car and vehicle apps" && domains.some((d) => d.id === "automotive_web") && !/\b(app|mobile|ios|android)\b/.test(t)));
  const coreBuckets = buckets.filter((x) => x.hits.length >= 1).map((x) => x.b.id as BucketId);

  /* ---- tier (qualitative, never a number) */
  let fitTier: FitTier;
  if (!buckets.length && !blocks.length) fitTier = "Partial Fit (Discovery Needed)";
  else if (tools.length >= 2 || special.length >= 1) fitTier = "Partial Fit (Discovery Needed)";
  else if (newNiches.length || tools.length === 1 || (!domains.length && mode !== "recruiter_jd" && blocks.length >= 2)) fitTier = "Strong Transferable Fit";
  else fitTier = "Strong Fit";

  /* ---- matched strengths with proof */
  const matchedStrengths: FitResult["matchedStrengths"] = buckets.slice(0, 4).map(({ b, hits }) => ({
    area: b.title,
    evidence: b.proof.slice(0, 2).join(". "),
    terms: hits.slice(0, 6),
  }));
  for (const d of domains.slice(0, 2)) {
    matchedStrengths.push({ area: `Domain: ${d.label}`, evidence: `Shipped work: ${d.proof}`, terms: [] });
  }
  if (mode !== "client_brief" || !matchedStrengths.length) {
    const ed = coreBuckets.includes("ai") || /\b(degree|bachelor|master|m\.?sc|b\.?s|computer science|data science)\b/i.test(t);
    matchedStrengths.unshift({
      area: "Background",
      evidence: `${OWNER_STATED.experience}, ${OWNER_STATED.shipped}, ${OWNER_STATED.roles.join(" and ")} roles${ed ? `. ${OWNER_STATED.education.join("; ")}` : ""}`,
      terms: [],
    });
  }

  /* ---- transferable architecture */
  const transferableMapping: FitResult["transferableMapping"] = [];
  for (const n of newNiches.slice(0, 2)) {
    transferableMapping.push({
      need: `${n.label.charAt(0).toUpperCase()}${n.label.slice(1)}`,
      mapsTo: `New to Ali's listed builds. The core pieces map to ${n.near}.`,
    });
  }
  for (const b of blocks.slice(0, 5)) transferableMapping.push({ need: b.label, mapsTo: b.mapsTo });

  /* ---- honest gaps and discovery */
  const gaps: string[] = [];
  for (const n of newNiches.slice(0, 2)) gaps.push(`The ${n.label} niche itself is new to Ali's listed builds: domain rules and edge cases get mapped in discovery.`);
  for (const tool of tools) gaps.push(`${tool} is not in Ali's verified stack. Worth confirming if it's core or flexible.`);
  for (const s of special) gaps.push(`Needs ${s}: scoped together on a discovery call.`);
  if (yearsAsked > 4) gaps.push(`The role asks for ${yearsAsked}+ years. Ali has ${OWNER_STATED.experience} plus Team Lead experience, worth discussing directly.`);
  if (!blocks.length && mode !== "recruiter_jd") gaps.push("The brief is light on features: a short call turns it into a clear scope.");
  if (mode === "client_brief" || mode === "mixed_or_general") gaps.push("Confirm must have features for launch, integrations and timeline on the call.");
  if (mode === "recruiter_jd") gaps.push("Confirm team setup, product stage and day to day stack on the call.");

  /* ---- summary */
  const areas = buckets.slice(0, 2).map((x) => x.b.title.split(" ")[0].replace(",", "").toLowerCase());
  const blockNames = blocks.slice(0, 3).map((b) => b.label.toLowerCase());
  let summary: string;
  if (fitTier === "Strong Fit") {
    summary =
      mode === "recruiter_jd"
        ? `The role's core needs${areas.length ? ` (${areas.join(" and ")})` : ""} line up closely with work Ali has shipped and led.`
        : `This lines up closely with products Ali has already shipped${domains[0] ? `, including ${domains[0].label}` : ""}.`;
  } else if (fitTier === "Strong Transferable Fit") {
    summary = newNiches.length
      ? `${newNiches[0].label.charAt(0).toUpperCase()}${newNiches[0].label.slice(1)} are new to Ali's listed builds, but the building blocks${blockNames.length ? ` (${blockNames.join(", ")})` : ""} are patterns he has shipped.`
      : tools.length === 1
        ? `Strong overlap with Ali's shipped work. ${tools[0]} is the one piece outside his verified stack.`
        : `The exact product is new, but its building blocks${blockNames.length ? ` (${blockNames.join(", ")})` : ""} map directly to work Ali has shipped.`;
  } else {
    summary =
      tools.length || special.length
        ? `There's real overlap, but parts fall outside Ali's verified experience (${[...tools, ...special].slice(0, 3).join(", ")}), so a short discovery call comes first.`
        : "There's not enough overlap to call it yet. A short discovery call will show where Ali's experience fits.";
  }

  const recommendedNextStep =
    mode === "recruiter_jd"
      ? "Book a short call with Ali to walk through the role, the team and the stack."
      : "Book a call to lock the scope, or tap Estimate My Project for a ballpark timeline. Ali confirms scope and quote on the call.";

  const firstLine = clean.text.split("\n").find((l) => l.trim().length > 8)?.trim() ?? "";
  const bookingBrief = `Fit check (${fitTier}, ${mode === "recruiter_jd" ? "job description" : "project brief"}): ${firstLine.slice(0, 220)}`;

  const tidy = (s: string) => noDashes(s);
  return {
    ok: true,
    mode,
    fitTier,
    summary: tidy(summary),
    matchedStrengths: matchedStrengths.map((m) => ({ area: tidy(m.area), evidence: tidy(m.evidence), terms: m.terms.map(tidy) })),
    transferableMapping: transferableMapping.map((m) => ({ need: tidy(m.need), mapsTo: tidy(m.mapsTo) })),
    honestGapsAndDiscovery: gaps.map(tidy),
    recommendedNextStep: tidy(recommendedNextStep),
    notes: clean.notes.map(tidy),
    bookingBrief: tidy(bookingBrief),
  };
}
