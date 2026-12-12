import { BEST_WORK, FACTS, KNOWN_PROJECTS, SOLUTIONS, findCaseStudy, findProject, projectsUsing, type KnownProject } from "./knowledge";
import { dayOptions, isSlot, parseSlot, windowOptions } from "./slots";
import { EMAIL_RE } from "./text";
import type { AlixRequest, AlixResponse, BookingDraft, ChatState, ScopeCard, Slot } from "./types";

/* ==========================================================================
   Alix's rules engine. Runs on every turn: it owns the booking flow and the
   scope estimator outright (so they behave the same with or without a
   language model), and answers portfolio questions from the site's data
   when no model is configured or the model call fails.

   Every sentence is written without dash characters (house style), and
   every claim about Ali comes from knowledge.ts. Estimates are labelled as
   ballparks and never include prices: Ali quotes after a call.
   ========================================================================== */

export type Route = "booking" | "estimate" | "qa";

const BOOK_RE = /\b(book|booking|schedule|meeting|call|appointment|consult(ation)?|talk to ali|hire|available)\b/i;
const CANCEL_RE = /\b(cancel|stop|never ?mind|forget it|not now)\b/i;
const BUILD_RE = /\b(build|make|create|develop|need|want|looking for|idea|planning|launch)\b/i;
const THING_RE = /\b(app|apps|application|website|site|platform|crm|saas|dashboard|store|shop|chatbot|bot|system|portal|mvp|marketplace|tool)\b/i;

const first = (name?: string) => (name ?? "").split(" ")[0] || "there";

/** Lowercase the first letter unless the word is an acronym (CRM, AI, UI/UX). */
const lcFirst = (s: string) => (/^[A-Z]{2}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
const an = (s: string) => (/^[aeiou]/i.test(s) ? "an" : "a");
/** "Fintech App" -> "fintech app", "Ecommerce" -> "ecommerce project", "UI/UX Design" -> "UI/UX design project". */
const catPhrase = (c: string) => {
  const words = c.split(" ").map((w) => (/^[A-Z]{2}/.test(w) ? w : w.toLowerCase())).join(" ");
  return /\b(app|website|store|platform|site)$/i.test(words) ? words : `${words} project`;
};

/** Which part of Alix handles this turn. The route uses it to decide whether a model may answer. */
export function routeFor(req: AlixRequest): Route {
  const t = req.message.trim();
  if (req.slot || req.state.booking || req.intent === "book") return "booking";
  if (req.intent === "estimate" || req.state.awaitingBrief) return "estimate";
  if (req.intent === "best-work") return "qa";
  if (looksLikeJd(t)) return "qa";
  if (BOOK_RE.test(t) && !THING_RE.test(t)) return "booking";
  if (BUILD_RE.test(t) && THING_RE.test(t) && t.length > 18 && !/\?$/.test(t)) return "estimate";
  return "qa";
}

/** A pasted job description: long, with hiring language. */
function looksLikeJd(t: string): boolean {
  return t.length > 250 && /\b(we are hiring|we're hiring|responsibilities|requirements|qualifications|candidate|job description|nice to have)\b/i.test(t);
}

export function respond(req: AlixRequest, now = new Date()): AlixResponse {
  const route = routeFor(req);
  if (route === "booking") return booking(req, now);
  if (route === "estimate") return estimate(req);
  return answer(req);
}

/* ------------------------------------------------------------- booking */

function slotPicker(picked: Partial<Slot> | undefined, now: Date) {
  const days = dayOptions(now);
  return { days, windows: windowOptions(picked?.day ?? days[0]?.day), picked };
}

function booking(req: AlixRequest, now: Date): AlixResponse {
  const text = req.message.trim();
  const state = req.state;
  const current = state.booking;

  if (current && CANCEL_RE.test(text) && !req.slot) {
    return { reply: "No problem, I've cancelled the booking. Anything else I can help with?", state: { ...state, booking: null }, source: "rules" };
  }

  // Start (or restart) the flow.
  if (!current) {
    const draft: BookingDraft = { summary: state.lastScope?.brief ?? state.fitBrief ?? undefined };
    return next(draft, state, now, `Lovely, let's get you on Ali's calendar. ${draft.summary ? "I've kept your project brief. " : ""}What's your name?`);
  }

  const draft: BookingDraft = { ...current.draft };

  // A question mid flow: answer it, then pick the flow back up.
  if ((current.step === "name" || current.step === "email") && /\?$/.test(text) && !req.slot) {
    const a = answer({ ...req, state: { ...state, booking: null } });
    return { ...a, reply: `${a.reply}\n\nWhenever you're ready, just send your ${current.step} to continue booking.`, state };
  }

  switch (current.step) {
    case "name": {
      const name = text
        .replace(/^(hi|hello|hey)[,!. ]*/i, "")
        .replace(/^(my name is|my name's|i am|i'm|im|this is|it's|its)\s+/i, "")
        .replace(/[^\p{L}\p{M}' .]/gu, "")
        .trim()
        .split(/\s+/)
        .slice(0, 4)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
      if (name.length < 2) return { reply: "Sorry, I didn't catch that. What's your name?", state, source: "rules" };
      draft.name = name;
      break;
    }
    case "email": {
      const m = text.match(EMAIL_RE);
      if (!m) return { reply: "That doesn't look like an email address. Could you double check it?", state, source: "rules" };
      draft.email = m[0].toLowerCase();
      break;
    }
    case "summary": {
      if (text.length < 3) return { reply: "Just a line or two about what you'd like to discuss is perfect.", state, source: "rules" };
      draft.summary = text.slice(0, 600);
      break;
    }
    case "slot": {
      const parsed = req.slot ?? parseSlot(text, now);
      draft.slot = { ...draft.slot, ...Object.fromEntries(Object.entries(parsed).filter(([, v]) => v)) };
      break;
    }
  }
  return next(draft, state, now);
}

/** Ask for whatever is still missing, or hand the finished booking back. */
function next(draft: BookingDraft, state: ChatState, now: Date, lead?: string): AlixResponse {
  const ask = (step: "name" | "email" | "summary" | "slot", reply: string, extra: Partial<AlixResponse> = {}): AlixResponse => ({
    reply,
    state: { ...state, awaitingBrief: false, booking: { step, draft } },
    source: "rules",
    ...extra,
  });

  if (!draft.name) return ask("name", lead ?? "What's your name?");
  if (!draft.email) return ask("email", `Thanks, ${first(draft.name)}! What email should Ali send the invite to?`);
  if (!draft.summary) return ask("summary", "In a line or two, what would you like to talk about?");
  if (!isSlot(draft.slot)) {
    const s = draft.slot ?? {};
    const reply = s.day
      ? "Great day. Which time window suits you?"
      : s.window
        ? "Got the time window. Which day works best?"
        : "Pick a day and a time window below (Italy time, with UTC shown too), or just type something like “tomorrow afternoon”.";
    return ask("slot", reply, { slotPicker: slotPicker(draft.slot, now) });
  }
  return {
    reply: "Perfect, booking that for you now…",
    state: { ...state, awaitingBrief: false, booking: null },
    bookingReady: { name: draft.name, email: draft.email, summary: draft.summary, slot: draft.slot },
    source: "rules",
  };
}

/* ------------------------------------------------------------ estimate */

type Kind = "mobile" | "crm" | "saas" | "ecommerce" | "website" | "webapp";

const BASE: Record<Kind, { label: string; weeks: [number, number] }> = {
  mobile: { label: "Hybrid mobile app (iOS & Android)", weeks: [4, 6] },
  crm: { label: "Custom CRM & admin dashboard", weeks: [3, 6] },
  saas: { label: "SaaS web platform", weeks: [4, 7] },
  ecommerce: { label: "Ecommerce store", weeks: [2, 4] },
  website: { label: "Business website", weeks: [1, 2] },
  webapp: { label: "Custom web app", weeks: [3, 5] },
};

export function buildScope(brief: string): ScopeCard {
  const t = brief.toLowerCase();
  const ai = /\b(ai|gpt|chat ?bot|assistant|machine learning|llm|automat\w*|signals?|recommend\w*|predict\w*|smart)\b/.test(t);
  const payments = /\b(payments?|stripe|paypal|subscriptions?|wallet|checkout|billing)\b/.test(t);
  const realtime = /\b(real ?time|live|tracking|chat|notifications?|gps|location)\b/.test(t);
  const roles = /\b(roles?|vendors?|drivers?|riders?|sellers?|multi|admins?|tenants?)\b/.test(t);

  let kind: Kind = "webapp";
  if (/\b(crm|leads?|pipeline|tickets?|back ?office|erp|client management)\b/.test(t)) kind = "crm";
  else if (/\b(mobile|ios|android|flutter|play store|app store|hybrid|phone)\b/.test(t) || (/\bapps?\b/.test(t) && !/\b(web ?app|website|saas|dashboard|portal)\b/.test(t))) kind = "mobile";
  else if (/\b(saas|dashboard|web ?app|platform|portal|multi tenant)\b/.test(t)) kind = "saas";
  else if (/\b(e ?commerce|store|shop|cart|products?|marketplace)\b/.test(t)) kind = "ecommerce";
  else if (/\b(website|landing|site|portfolio|web page|webpage)\b/.test(t)) kind = "website";

  const base = BASE[kind];
  const extra = (payments ? 1 : 0) + (realtime ? 1 : 0) + (roles ? 1 : 0) + (ai ? 1 : 0);
  const lo = base.weeks[0] + Math.floor(extra / 2);
  const hi = base.weeks[1] + extra;

  const stack: Record<Kind, string[]> = {
    mobile: ["Flutter", "Firebase", "Node.js API"],
    crm: ["Next.js", "Node.js", "PostgreSQL"],
    saas: ["Next.js", "Node.js", "PostgreSQL"],
    ecommerce: ["Next.js", "Node.js", "MongoDB"],
    website: ["Next.js", "TypeScript"],
    webapp: ["Next.js", "Node.js", "PostgreSQL"],
  };
  const s = [...stack[kind]];
  if (ai) s.push("AI APIs");
  if (payments) s.push(kind === "ecommerce" ? "Stripe & PayPal" : "Stripe");

  const deliverables: Record<Kind, string[]> = {
    mobile: [
      "iOS and Android app from one Flutter codebase",
      payments ? "User accounts, payments and admin panel" : "User accounts, backend API and admin panel",
      "Release to the App Store and Google Play",
    ],
    crm: [
      "Clients, leads and pipeline in one place",
      "Role based dashboard with reports",
      "Email and third party integrations",
    ],
    saas: [
      "Responsive web app with sign in and user roles",
      payments ? "Subscriptions and billing with Stripe" : "Dashboard for the core workflows",
      "Cloud deployment with CI/CD",
    ],
    ecommerce: [
      "Storefront with catalog, search and filters",
      "Cart, checkout and Stripe or PayPal payments",
      "Order and product management panel",
    ],
    website: [
      "Responsive multi page website",
      "Fast loading, SEO ready pages",
      "Enquiry forms wired to your email",
    ],
    webapp: [
      "Responsive web app built around your workflow",
      "Admin panel and secure API",
      "Cloud deployment with CI/CD",
    ],
  };
  const d = [...deliverables[kind]];
  if (ai) d[1] = /\b(chat ?bot|assistant)\b/.test(t) ? "AI assistant trained on your content" : "AI features via AI APIs: insights, automation or signals";
  if (realtime && !ai && kind !== "website") d[1] = `${d[1]}, with live updates`;

  return {
    projectType: ai ? `${base.label} with AI` : base.label,
    stack: s.slice(0, 5),
    timeline: `${lo} to ${Math.max(hi, lo + 1)} weeks`,
    deliverables: d,
    similar: similarTo(t, kind, ai),
    brief: brief.trim().slice(0, 600),
  };
}

function similarTo(t: string, kind: Kind, ai: boolean): ScopeCard["similar"] {
  const pick = (slug: string) => {
    const p = KNOWN_PROJECTS.find((x) => x.slug === slug);
    return p ? { name: p.name, slug: p.slug } : undefined;
  };
  if (/\b(trading|crypto|stocks?|fintech|finance|invest\w*|portfolio tracker)\b/.test(t) || (ai && kind === "mobile")) return pick("quantiva-hq");
  if (/\b(delivery|riders?|drivers?|courier|food)\b/.test(t)) return pick("teztar");
  if (/\b(vendors?|events?|local|nearby|food trucks?)\b/.test(t)) return pick("vendrville");
  if (/\b(fantasy|sports?|tournaments?)\b/.test(t)) return pick("sports-fantasy");
  if (/\b(travel\w*|trips?|tours?)\b/.test(t)) return pick("traveling");
  if (/\b(salon|beauty|parlou?r|booking)\b/.test(t)) return pick("beauty-parlour");
  if (kind === "mobile") return pick("md-scents");
  if (kind === "ecommerce") return pick("trenndi");
  if (kind === "website") return pick("df-detailing");
  return undefined;
}

export function scopeReply(card: ScopeCard): string {
  const similar = card.similar ? ` It's close to ${card.similar.name}, which Ali built.` : "";
  const type = lcFirst(card.projectType);
  return `Here's a ballpark: ${an(type)} ${type} usually takes about ${card.timeline}.${similar} Ali confirms the final scope and quote on a short call.`;
}

function estimate(req: AlixRequest): AlixResponse {
  const text = req.message.trim();
  const wantsPrompt = req.intent === "estimate" && (!text || /^\W*estimate my project\W*$/i.test(text.replace(/[^\w\s]/g, "").trim()));
  if (wantsPrompt || text.length < 8) {
    return {
      reply: "Tell me what you want to build: the kind of product, who it's for and the key features. For example: “a Flutter app for gyms with bookings, payments and an admin panel”.",
      state: { ...req.state, awaitingBrief: true },
      source: "rules",
    };
  }
  const card = buildScope(text);
  return { reply: scopeReply(card), scope: card, state: { ...req.state, awaitingBrief: false, lastScope: card }, source: "rules" };
}

/* ------------------------------------------------------------ answers */

const WORK_ACTION = { label: "See the work ↓", target: "#work" };

function projectLine(p: KnownProject): string {
  return `${p.name} (${catPhrase(p.category).replace(/ project$/, "")}): ${p.summary.replace(/\.$/, "")}.`;
}

export function answer(req: AlixRequest): AlixResponse {
  const t = req.message.trim().toLowerCase();
  const state = { ...req.state, awaitingBrief: false };
  const r = (reply: string, extra: Partial<AlixResponse> = {}): AlixResponse => ({ reply, state, source: "rules", ...extra });

  if (looksLikeJd(t) || /\b(job description|jd|fit check|am i a fit|is ali a fit|good fit)\b/.test(t)) {
    return r("That looks like a role or brief to check against Ali's experience. Open the Fit / Brief Check tab, paste it there, and I'll map it to his real work with honest gaps, no scores.", {
      actions: [{ label: "Open Fit / Brief Check", target: "#alix-fit" }],
    });
  }

  if (req.intent === "best-work" || /\b(best|top|favou?rite|featured|show)\b.*\b(work|projects?|apps?)\b|\bportfolio\b/.test(t)) {
    const list = BEST_WORK.slice(0, 4).map(projectLine).join("\n");
    return r(`Here's what Ali is proudest of:\n${list}\nWant me to estimate something similar for you?`, { actions: [WORK_ACTION] });
  }

  /* Case studies (AtCare and Alix live only in the catalog). */
  const cs = findCaseStudy(t);
  if (cs && !/\b(build|make|want|need)\b/.test(t)) {
    return r(cs.bluf, { actions: [{ label: "Read the case study", target: `/work/${cs.slug}` }] });
  }

  if (/\b(shopify|wix|woocommerce|wordpress)\b/.test(t)) {
    const web = SOLUTIONS.find((x) => x.slug === "custom-web-ecommerce")!;
    return r(`Yes. ${web.bluf}`, { actions: [{ label: "Web & ecommerce solutions", target: `/solutions/${web.slug}` }] });
  }

  const p = findProject(t);
  if (p) {
    const stores = p.links.length ? ` It's available on ${p.links.join(" and ")}.` : "";
    const feats = p.features.length ? ` Highlights: ${p.features.slice(0, 3).map(lcFirst).join(", ")}.` : "";
    const built = p.tech.length ? ` Built with ${p.tech.slice(0, 5).join(", ")}.` : "";
    const cat = catPhrase(p.category);
    return r(`${p.name} is ${an(cat)} ${cat}. ${p.summary.replace(/\.$/, "")}.${built}${feats}${stores}`, {
      actions: [WORK_ACTION],
    });
  }

  if (/\b(price|cost|budget|rate|charge|how much|quote|fees?)\b/.test(t)) {
    return r("Pricing depends on scope, so Ali gives a firm quote after a short call. I can estimate your project's timeline right now, or book that call for you.");
  }
  if (/\b(where|location|based|country|timezone|time zone|remote)\b/.test(t)) {
    return r(`Ali is based in ${FACTS.location} and works ${FACTS.working.toLowerCase()} with clients anywhere. Calls are scheduled in Italy time (CET), with UTC shown too.`);
  }
  if (/\b(contact|email|phone|whatsapp|reach|number)\b/.test(t)) {
    return r(`You can email Ali at ${FACTS.email}, call or WhatsApp ${FACTS.phone}, or let me book a call for you right here.`);
  }
  if (/\b(experience|years|since|background|who is|about ali|who are you)\b/.test(t)) {
    const since = ` He has ${FACTS.experience} and an ${FACTS.education[0]}.`;
    return r(`I'm Alix, Ali's AI companion. ${FACTS.name} is a ${FACTS.role} building AI powered apps, hybrid mobile apps, custom web apps and CRMs.${since} His work centres on ${FACTS.focus.map((f) => f.title.toLowerCase()).join(", ")}.`);
  }

  const TECH = ["flutter", "react native", "next.js", "nextjs", "react", "node", "firebase", "ai", "openai", "postgres", "mongodb", "aws", "docker", "stripe", "crm", "saas", "wordpress", "shopify"];
  const tech = TECH.find((k) => new RegExp(`\\b${k.replace(".", "\\.")}\\b`).test(t));
  if (tech) {
    const key = tech === "nextjs" ? "next" : tech === "postgres" ? "postgre" : tech === "node" ? "node" : tech;
    if (tech === "crm" || tech === "saas") {
      return r("Yes. Custom CRMs, admin panels and SaaS dashboards are one of Ali's three focus areas: clients, sales, tickets and reports in one place, built with Next.js, Node.js, PostgreSQL or MongoDB.");
    }
    if (tech === "ai") {
      return r("Yes. AI is one of Ali's focus areas: AI features that do real work inside the product, like the news based trading signals and AI strategies in Quantiva HQ. He integrates AI APIs into mobile and web apps.", { actions: [WORK_ACTION] });
    }
    const used = projectsUsing(key);
    if (used.length) {
      return r(`Yes, Ali works with ${tech === "nextjs" ? "Next.js" : tech.replace(/\b\w/g, (c) => c.toUpperCase())}. It's in the stack of ${used.slice(0, 4).map((x) => x.name).join(", ")}.`, { actions: [WORK_ACTION] });
    }
    const inTools = FACTS.tools.some((x) => x.toLowerCase().includes(key));
    if (inTools) return r(`Yes, that's part of Ali's toolkit: ${FACTS.tools.join(", ")}.`);
  }

  if (/\b(services?|solutions?|what (do|can) (you|ali|he) (do|build)|skills?|offer)\b/.test(t)) {
    return r(`Ali works across five areas: ${SOLUTIONS.map((x) => x.name).join(", ")}. Tell me about your idea and I'll estimate it, or open a solution page for details.`, {
      actions: [{ label: "See all solutions", target: "/solutions" }],
    });
  }
  if (/^(hi|hello|hey|yo|salam|assalam|good (morning|afternoon|evening))\b/.test(t)) {
    return r("Hi! I'm Alix, Ali's AI companion. I can tell you about his work, estimate your project, or book a call with him. What would you like?");
  }
  if (/\b(thanks|thank you|great|perfect|awesome|cool)\b/.test(t)) {
    return r("Anytime! Anything else? I can estimate a project or book a call with Ali.");
  }

  return r("I can answer questions about Ali's work and skills, estimate a project, or book a call with him. Try asking about Quantiva HQ, Flutter or CRMs, or describe what you want to build.");
}
