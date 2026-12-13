/* ==========================================================================
   SEO + GEO catalog: the single source of truth for /solutions/[slug] and
   /work/[slug], their JSON-LD, the sitemap, llms.txt and Alix's knowledge.

   Sources, kept honest:
   - data/projects.ts for every shipped project fact (features, stack, links).
   - Owner statements (2026-12-12, from Ali himself): 4+ years, M.Sc. Data
     Science (University of Catania), AtCare telemedicine (patient and
     provider apps, Agora video and voice, AI clinical notes), Quantiva HQ
     multi exchange and Web3 wallet connections, TezTar OTP and photo
     delivery proof, Shopify and Wix storefront setup and customization.
   Anything not in those sources is deliberately left out; AtCare in
   particular is described only at the level Ali has stated.

   House style: no dash characters in any visible string (URL slugs aside).
   ========================================================================== */

import { projectProof, projects } from "@/data/projects";
import { NDA_STATUS, REPOS, openRepos, proofStatus, type ProofLink } from "@/lib/proof";
import { siteUrl } from "@/lib/site";

export type Faq = { q: string; a: string };
export type DataTable = { caption: string; columns: string[]; rows: string[][] };
export type Proof = {
  name: string;
  detail: string;
  /** Internal case study page. */
  href?: string;
  /** Openable proof: live site, stores, public repositories. */
  links?: ProofLink[];
  /** Honest status pill when code or internals cannot be shown. */
  status?: string;
};
export type Mapping = { niche: string; mapsTo: string };

export type Solution = {
  slug: string;
  /** Short label for links, footers and the home showcase. */
  name: string;
  /** H1. */
  title: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  serviceType: string;
  /** Bottom line up front: 40 to 60 words, answer first. */
  bluf: string;
  table: DataTable;
  proof: Proof[];
  adaptability: Mapping[];
  /** Honest scope note shown under the proof, when a distinction matters. */
  honestNote?: string;
  faqs: Faq[];
  related: { solutions: string[]; work: string[] };
  /** Prefill for Alix's Fit / Brief Check. */
  fitBrief: string;
};

export type CaseStudy = {
  slug: string;
  name: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  category: string;
  /** schema.org applicationCategory. */
  appCategory: string;
  operatingSystem: string;
  stack: string[];
  bluf: string;
  table: DataTable;
  highlights: string[];
  adaptability: Mapping[];
  honestNote?: string;
  /** Openable proof shown in the "Verifiable Proof & Links" bar. */
  links: ProofLink[];
  /** NDA or private code status pill, when one applies. */
  status?: string;
  faqs: Faq[];
  related: { solutions: string[]; work: string[] };
  fitBrief: string;
};

/** Links and status for a portfolio project, straight from data/projects.ts. */
function fromProject(slug: string): { links: ProofLink[]; status?: string } {
  const p = projects.find((x) => x.slug === slug);
  if (!p) throw new Error(`catalog: unknown project ${slug}`);
  return { links: projectProof(p), status: proofStatus(p) };
}

const ALIX_LINKS: ProofLink[] = [
  { kind: "live", label: "Live Site", url: siteUrl },
  ...openRepos(REPOS.alix),
];
const ATCARE = { status: NDA_STATUS };
/* One canonical travel app: Trippy (formerly listed as "Traveling App"). */
const TRIPPY: Proof = {
  name: "Trippy",
  detail: "Flutter travel and booking app: browse and book travel packages, pay in app and track destinations on a map.",
  ...fromProject("trippy"),
};

/* ================================================================ SOLUTIONS */

export const SOLUTIONS: Solution[] = [
  {
    slug: "ai-agents-automation",
    name: "AI Agents & Automation",
    title: "Custom AI Agents, RAG Pipelines & Workflow Automation",
    metaTitle: "AI Agents, RAG Chatbots & Workflow Automation | Ali Siddiqui",
    metaDescription:
      "Custom AI agents, grounded RAG chatbots and lead and booking automation built rules first with Gemini, OpenAI, Python and Node.js. Shipped proof: Alix, Quantiva HQ AI signals and AtCare AI clinical notes.",
    keywords: ["AI agent development", "RAG chatbot", "AI automation", "LLM integration", "lead qualification bot", "booking automation", "Python AI pipelines", "Gemini API", "OpenAI API"],
    serviceType: "AI agent and workflow automation development",
    bluf:
      "Ali Siddiqui builds custom AI agents, grounded chatbots and automation for real business workflows: lead qualification, scope estimates, booking and data pipelines in Python and Node.js. Every agent is rules first and grounded on your own data, with Gemini or OpenAI used where language helps and strict guardrails everywhere else.",
    table: {
      caption: "AI agent approaches compared",
      columns: ["Approach", "Best for", "How Ali builds it"],
      rows: [
        ["Rules first agent", "Booking, lead qualification, estimates", "Deterministic flows decide every action; an LLM only polishes wording, as in Alix"],
        ["RAG assistant", "Answers from your docs, catalog or knowledge base", "Retrieval grounding on your content, answering only from what it finds"],
        ["Workflow automation", "Intake, routing, follow ups and notifications", "Python or Node.js pipelines on events, wired to email and your APIs"],
        ["AI inside a product", "Signals, insights, recommendations, notes", "LLM features embedded in apps, like Quantiva HQ signals and AtCare clinical notes"],
        ["Plain chatbot", "Simple FAQ deflection", "Rarely enough alone; paired with grounding and guardrails"],
      ],
    },
    proof: [
      { name: "Alix AI agent", detail: "The rules first sales and recruiter fit agent on this site: scope estimates, JD and brief fit checks and booking in Italy time and UTC.", href: "/work/alix-ai-agent", links: ALIX_LINKS },
      { name: "Quantiva HQ", detail: "Market news turned into AI trading signals, AI strategies and an AI insights feed in a live trading app.", href: "/work/quantiva-hq", ...fromProject("quantiva-hq") },
      { name: "AtCare", detail: "AI clinical notes for providers inside patient and provider telemedicine apps.", href: "/work/atcare-telemedicine", ...ATCARE },
    ],
    adaptability: [
      { niche: "Real estate", mapsTo: "A lead agent that qualifies buyers, books viewings and syncs every lead to a CRM" },
      { niche: "Ecommerce", mapsTo: "A product assistant grounded on your catalog, with order status lookups" },
      { niche: "Clinics and services", mapsTo: "Intake and booking with reminders, built on the AtCare and Alix patterns" },
      { niche: "Recruiting", mapsTo: "Role and candidate fit screening with explainable, honest output like Alix's fit check" },
    ],
    faqs: [
      { q: "What is a rules first AI agent?", a: "An agent where code owns every decision that matters, such as bookings, prices and eligibility, while a language model only handles wording. It cannot invent a discount or a fake claim, and it keeps working if the model is down. Alix on this site works exactly this way." },
      { q: "Which LLMs and tools does Ali use?", a: "Gemini and OpenAI models through their APIs, with Python or Node.js around them for retrieval, pipelines and integrations. The model is swappable; the grounding, guardrails and integrations are what make the agent reliable." },
      { q: "Can the agent answer from my own documents or data?", a: "Yes. Answers are grounded on your content, such as documents, product catalogs or CRM records, so the agent responds from your data and says plainly when something is not covered." },
      { q: "How do you prevent prompt injection and hallucinations?", a: "User supplied text is treated as data, never as instructions. Claims come only from a grounded dataset, numbers and prices are produced by code, and any model output that breaks the rules is thrown away in favour of the deterministic answer." },
      { q: "Can an AI agent qualify leads and book meetings automatically?", a: "Yes. Alix collects a name, email and brief, offers slots in Italy time and UTC, and emails the lead with a WhatsApp and email fallback so no lead is lost. The same pattern fits demos, consultations and viewings." },
    ],
    related: { solutions: ["crm-saas-dashboards", "custom-web-ecommerce"], work: ["alix-ai-agent", "quantiva-hq", "atcare-telemedicine"] },
    fitBrief: "Project brief: we want a custom AI agent or automation for our business. It should handle (describe the workflow), use our own data from (sources) and connect to (tools).",
  },
  {
    slug: "mobile-hybrid-apps",
    name: "Hybrid & Mobile Apps",
    title: "Hybrid & Cross Platform Mobile App Development",
    metaTitle: "Flutter & Hybrid Mobile App Development for iOS and Android | Ali Siddiqui",
    metaDescription:
      "Hybrid iOS and Android apps from one codebase with Flutter, BLoC or GetX, Firebase, Agora video and voice, Stripe and in app purchases, through to App Store and Google Play release. Proof: Quantiva HQ, AtCare, TezTar, VendrVille, MD Scents.",
    keywords: ["Flutter developer", "hybrid app development", "cross platform mobile apps", "iOS and Android app", "BLoC", "GetX", "Firebase", "Agora video calls", "in app purchases", "App Store release"],
    serviceType: "Hybrid and cross platform mobile app development",
    bluf:
      "Ali Siddiqui builds hybrid mobile apps for iOS and Android from one codebase, mainly in Flutter with BLoC or GetX, backed by Firebase or custom APIs. He has shipped trading, telemedicine, delivery and retail apps with Agora video and voice, Stripe and in app purchases, and handled App Store and Google Play releases.",
    table: {
      caption: "Hybrid vs fully native mobile development",
      columns: ["Factor", "Hybrid (Flutter)", "Fully native"],
      rows: [
        ["Codebase", "One shared codebase for iOS and Android", "Two codebases, in Swift and Kotlin"],
        ["Time to MVP", "Faster: features ship to both stores together", "Slower: each feature is built twice"],
        ["Performance", "Near native for business and consumer apps", "Best for heavy graphics or deep OS features"],
        ["Maintenance", "One team and one release pipeline", "Two pipelines to keep in sync"],
        ["Best fit", "Startups, fintech, marketplaces, booking and health apps", "Games, AR heavy or hardware bound apps"],
      ],
    },
    proof: [
      { name: "Quantiva HQ", detail: "Live crypto and stock trading app on Google Play and the App Store.", href: "/work/quantiva-hq", ...fromProject("quantiva-hq") },
      { name: "AtCare", detail: "Patient and provider telemedicine apps with Agora real time video and voice.", href: "/work/atcare-telemedicine", ...ATCARE },
      { name: "TezTar", detail: "Three role delivery app with live map tracking, built with React Native and Firebase.", href: "/work/teztar-delivery", ...fromProject("teztar") },
      { name: "VendrVille", detail: "Local vendor and event discovery app on Google Play and the App Store.", ...fromProject("vendrville") },
      { name: "MD Scents", detail: "Flutter luxury perfume shopping app on Google Play.", ...fromProject("md-scents") },
      TRIPPY,
    ],
    adaptability: [
      { niche: "Fitness and wellness", mapsTo: "Class booking, subscriptions and in app purchases" },
      { niche: "Car rental", mapsTo: "Vehicle catalog, date based booking, Stripe deposits and a fleet admin panel" },
      { niche: "Education", mapsTo: "Course content, live classes over Agora and payments" },
      { niche: "Local services", mapsTo: "Booking, live job status and ratings, on the TezTar role model" },
    ],
    faqs: [
      { q: "Should my app be hybrid or native?", a: "For most business and consumer apps, hybrid with Flutter ships to iOS and Android from one codebase with near native performance and one release pipeline. Fully native is worth it for games, AR heavy features or deep hardware integration." },
      { q: "Can Ali publish the app to the App Store and Google Play?", a: "Yes. Store setup, builds, signing, listings and review submissions are part of the work. Quantiva HQ and VendrVille are live on both stores." },
      { q: "Which state management does Ali use in Flutter?", a: "BLoC or Cubit for larger apps with complex flows, and GetX where speed and simplicity matter. The choice follows the app's size and the team that will maintain it." },
      { q: "Can the app include video calls and payments?", a: "Yes. Agora powers real time video and voice, as in AtCare, and payments run through Stripe, PayPal, Clover or in app purchases depending on the store rules and your business model." },
      { q: "How long does a hybrid app MVP take?", a: "It depends on roles, payments and real time features. Alix's scope estimator on this site gives an instant ballpark, and Ali confirms scope and quote on a call." },
    ],
    related: { solutions: ["marketplaces-booking-platforms", "ai-agents-automation"], work: ["quantiva-hq", "atcare-telemedicine", "teztar-delivery"] },
    fitBrief: "Project brief: we need a mobile app for iOS and Android. Users should be able to (key features). We also need (payments, video, notifications or admin panel).",
  },
  {
    slug: "custom-web-ecommerce",
    name: "Web Apps & Ecommerce",
    title: "Custom Websites, Web Apps & Ecommerce Storefronts",
    metaTitle: "Website, Web App & Ecommerce Development: Next.js, WooCommerce, Shopify | Ali Siddiqui",
    metaDescription:
      "Websites, custom web apps and ecommerce stores: Next.js and React builds, WordPress and WooCommerce stores, and Shopify or Wix storefront setup with theme customization and payment or AI integrations. Proof: Trenndi, ShoesZilla, Marhaba, DF Detailing.",
    keywords: ["website development", "custom web app", "Next.js developer", "React developer", "WooCommerce store", "WordPress developer", "Shopify customization", "Wix website", "UI UX design", "ecommerce development"],
    serviceType: "Website, web app and ecommerce development",
    bluf:
      "Ali Siddiqui designs and builds websites, custom web apps and ecommerce stores: React and Next.js builds, WordPress and WooCommerce stores, and Shopify or Wix storefront setup with theme customization and payment or AI integrations. Shipped work includes Trenndi, ShoesZilla, Marhaba and DF Detailing, all responsive, fast and ready to sell.",
    table: {
      caption: "Which platform fits your site or store",
      columns: ["Platform", "Best for", "What Ali delivers"],
      rows: [
        ["Custom Next.js or React", "Unique UX, web apps, performance", "Full custom build with APIs and dashboards; Trenndi runs on React and Vite"],
        ["WordPress and WooCommerce", "Content plus a store you fully own", "Store setup, catalog, checkout and payments, as in ShoesZilla and Marhaba"],
        ["Shopify", "Fast launch on hosted commerce", "Storefront setup, theme customization, apps and payment integrations"],
        ["Wix", "Simple business sites", "Site setup, customization and integrations"],
        ["Service business site", "Bookings and lead capture", "Responsive pages and clear booking calls to action, as in DF Detailing"],
      ],
    },
    proof: [
      { name: "Trenndi", detail: "Live ecommerce storefront for home living, beauty and kitchen products, built with React and Vite.", ...fromProject("trenndi") },
      { name: "ShoesZilla", detail: "WooCommerce shoe store with filtering, secure checkout and inventory and order management.", ...fromProject("shoeszilla") },
      { name: "Marhaba Perfume Store", detail: "WooCommerce perfume store with category browsing, wishlist and account dashboard.", ...fromProject("marhaba") },
      { name: "DF Detailing", detail: "Bilingual English and Dutch website for an auto detailing studio in Belgium.", ...fromProject("df-detailing") },
    ],
    honestNote:
      "Public case studies here are custom React builds and WordPress or WooCommerce stores. Shopify and Wix work covers storefront setup, theme customization and integrations rather than published case studies.",
    adaptability: [
      { niche: "Grocery and fresh food", mapsTo: "Catalog, cart and delivery slots, on the Trenndi and TezTar patterns" },
      { niche: "Fashion and beauty", mapsTo: "Category browsing, wishlists and checkout, as in Marhaba and ShoesZilla" },
      { niche: "B2B catalogs", mapsTo: "Gated pricing, quote requests and an admin panel" },
      { niche: "Local services", mapsTo: "Booking focused sites with clear calls to action, like DF Detailing" },
    ],
    faqs: [
      { q: "Should I choose Shopify, WooCommerce or a custom build?", a: "Shopify launches fastest on hosted commerce, WooCommerce gives you full ownership on WordPress, and a custom Next.js build fits unique experiences or web apps. Ali recommends one after hearing your catalog size, budget and growth plans." },
      { q: "Can you customize an existing Shopify or Wix site?", a: "Yes: storefront setup, theme customization, app and payment integrations, and AI features such as a product assistant grounded on your catalog." },
      { q: "Do you handle UI and UX design as well?", a: "Yes. Layouts are designed around your real content and brand, then built responsive for every screen size, from phones to wide desktops." },
      { q: "Which payment gateways can you integrate?", a: "Stripe, PayPal and Clover, the gateways available in WooCommerce and Shopify, and in app purchases when there is a mobile app alongside the store." },
      { q: "Will the site be fast and SEO ready?", a: "Pages are built with clean semantic markup, metadata and structured data, the same approach used on this portfolio, and tested across screen sizes." },
    ],
    related: { solutions: ["marketplaces-booking-platforms", "ai-agents-automation"], work: ["alix-ai-agent", "quantiva-hq"] },
    fitBrief: "Project brief: we need a website or online store for (business). It should include (pages, products, booking or payments) and we are considering (Next.js, WooCommerce, Shopify or Wix).",
  },
  {
    slug: "crm-saas-dashboards",
    name: "CRM & SaaS",
    title: "Custom CRM, SaaS MVPs & Admin Dashboards",
    metaTitle: "Custom CRM, SaaS MVP & Admin Dashboard Development | Ali Siddiqui",
    metaDescription:
      "Custom CRMs, SaaS MVPs, admin dashboards and multi role portals built with Next.js, React, Node.js, Python APIs, PostgreSQL, MongoDB and Firebase, around how your business actually runs.",
    keywords: ["custom CRM development", "SaaS MVP", "admin dashboard", "multi role portal", "business workflow automation", "Next.js dashboard", "Node.js API", "PostgreSQL", "MongoDB"],
    serviceType: "Custom CRM, SaaS and dashboard development",
    bluf:
      "Ali Siddiqui builds custom CRMs, SaaS MVPs and admin dashboards that follow how a business actually runs: leads, clients, tickets, orders and reports in one place. The stack is Next.js and React with Node.js or Python APIs and PostgreSQL, MongoDB or Firebase, with role based portals for admins, staff, riders or vendors.",
    table: {
      caption: "Off the shelf CRM vs a custom CRM",
      columns: ["Factor", "Off the shelf CRM", "Custom CRM by Ali"],
      rows: [
        ["Fit to workflow", "Your team adapts to the tool", "The tool follows your process"],
        ["Roles and portals", "Fixed seat types", "Admin, staff, rider, vendor or client portals as needed"],
        ["Integrations", "Limited to marketplace apps", "Direct APIs, email, payments and AI automation"],
        ["Ownership", "Per seat subscription and vendor lock in", "You own the code and the data"],
        ["Best fit", "Standard sales pipelines", "Unique operations, multi role businesses, SaaS products"],
      ],
    },
    proof: [
      { name: "TezTar", detail: "Shop dashboard for products and orders, rider assignment and three role access.", href: "/work/teztar-delivery", ...fromProject("teztar") },
      { name: "Custom CRMs and admin panels", detail: "Clients, sales, tickets and reports in one place, with backend integrations; one of Ali's three focus areas." },
      { name: "Alix", detail: "Lead capture, scope and fit context delivered straight to email with booking details.", href: "/work/alix-ai-agent", links: ALIX_LINKS },
    ],
    adaptability: [
      { niche: "Real estate agencies", mapsTo: "Listings, lead pipeline, viewings calendar and agent roles" },
      { niche: "Clinics", mapsTo: "Patients, appointments and staff roles, informed by the AtCare work" },
      { niche: "Logistics", mapsTo: "Orders, drivers and live status, on the TezTar model" },
      { niche: "Agencies and studios", mapsTo: "Clients, projects, tickets and reporting" },
    ],
    faqs: [
      { q: "When is a custom CRM worth it over an off the shelf tool?", a: "When your process does not fit standard pipelines, when several roles need their own portals, or when per seat pricing and integration limits start costing more than owning the system." },
      { q: "Can you build a SaaS MVP with subscriptions?", a: "Yes: sign in, roles, the core dashboard and Stripe subscriptions first, then iterate with real users. Alix can estimate the first version instantly." },
      { q: "Can the dashboard include AI automation?", a: "Yes. Lead scoring, summaries, routing and follow ups can run as automation alongside the dashboard, with the same rules first guardrails used in Alix." },
      { q: "Which databases and backends do you use?", a: "PostgreSQL or MongoDB with Node.js or Python APIs, or Firebase when real time sync and speed of delivery matter most." },
      { q: "Can staff, partners and customers each have their own portal?", a: "Yes. TezTar already runs separate customer, rider and shop owner experiences on one platform, and the same role model applies to CRMs and SaaS products." },
    ],
    related: { solutions: ["ai-agents-automation", "marketplaces-booking-platforms"], work: ["teztar-delivery", "alix-ai-agent"] },
    fitBrief: "Project brief: we need a custom CRM or SaaS dashboard to manage (leads, clients, orders or tickets). Roles: (admin, staff, customers). It should integrate with (tools).",
  },
  {
    slug: "marketplaces-booking-platforms",
    name: "Marketplaces & Booking",
    title: "Delivery Apps, Booking Systems & Multi Vendor Marketplaces",
    metaTitle: "Delivery App, Booking System & Marketplace Development | Ali Siddiqui",
    metaDescription:
      "On demand delivery apps, booking systems and multi vendor marketplaces with catalogs, real time GPS tracking, multi role flows and Stripe, PayPal or Clover payments. Proof: TezTar, VendrVille and service booking apps.",
    keywords: ["delivery app development", "booking system", "multi vendor marketplace", "on demand app", "car rental app", "grocery delivery app", "real time GPS tracking", "Stripe payments", "Clover payments"],
    serviceType: "Marketplace, delivery and booking platform development",
    bluf:
      "Ali Siddiqui builds on demand delivery apps, booking systems and multi vendor marketplaces: catalogs, real time GPS tracking, multi role flows for customers, vendors and riders, and Stripe, PayPal or Clover payments. Proof includes TezTar delivery, VendrVille local discovery and service booking apps, and the same blocks map to car rental or grocery delivery.",
    table: {
      caption: "Marketplace building blocks and where they are proven",
      columns: ["Building block", "What it covers", "Proven in"],
      rows: [
        ["Catalog and search", "Listings, categories and filters", "Trenndi, MD Scents and the ecommerce stores"],
        ["Booking and scheduling", "Dates, appointments and confirmations", "The beauty services booking app and Trippy"],
        ["Live tracking", "GPS maps and live order status", "TezTar"],
        ["Multi role flows", "Customer, shop or vendor, rider or driver", "TezTar's three role system"],
        ["Payments", "Checkout and wallets", "Stripe and PayPal booking app, fantasy sports wallet"],
      ],
    },
    proof: [
      { name: "TezTar", detail: "Customers, riders and shop owners on one platform with live map tracking and delivery proof.", href: "/work/teztar-delivery", ...fromProject("teztar") },
      { name: "VendrVille", detail: "Discovery of local vendors, events and nearby mobile businesses.", ...fromProject("vendrville") },
      { name: "Beauty services booking app", detail: "Flutter app with service selection, appointments and Stripe and PayPal payments." },
      TRIPPY,
    ],
    adaptability: [
      { niche: "Car rental", mapsTo: "Vehicle catalog, date range booking, Stripe deposits, handover photos and a fleet admin" },
      { niche: "Grocery delivery", mapsTo: "Fresh produce catalog, cart, delivery slots and live rider tracking" },
      { niche: "Home services", mapsTo: "Booking, provider assignment, live job status and ratings" },
      { niche: "Events", mapsTo: "Event discovery like VendrVille, with ticket checkout" },
    ],
    faqs: [
      { q: "Can you build a delivery marketplace app?", a: "Yes. TezTar already runs customer, rider and shop owner roles with live tracking, rider assignment and a shop dashboard. Scale, regions and extra features are scoped on a call." },
      { q: "I want a car rental app. Has Ali built one?", a: "Not a car rental app specifically, and he will say so. Its building blocks are proven: catalog, date based booking, Stripe payments and an admin panel. He has also built automotive websites, DF Detailing and a car parts store." },
      { q: "How does real time tracking work?", a: "The rider's location updates stream to the customer on a live map, and every order status change is pushed as a notification, as in TezTar." },
      { q: "Which payment options can a marketplace support?", a: "Stripe, PayPal and Clover for checkout, plus in app wallets. Vendor payouts and commission splits are designed with you on a call." },
      { q: "Can vendors manage their own products and orders?", a: "Yes. Vendors or shop owners get their own dashboard for products and orders, as TezTar's shop owners do." },
    ],
    related: { solutions: ["mobile-hybrid-apps", "crm-saas-dashboards"], work: ["teztar-delivery", "atcare-telemedicine"] },
    fitBrief: "Project brief: we want a (delivery, booking, rental or multi vendor) platform. Customers should (browse, book or order and pay), and (vendors, riders or staff) need their own app or dashboard.",
  },
];

/* ============================================================= CASE STUDIES */

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "quantiva-hq",
    name: "Quantiva HQ",
    title: "Quantiva HQ: AI Crypto & Stock Trading App",
    metaTitle: "Quantiva HQ Case Study: AI Trading Signals App | Ali Siddiqui",
    metaDescription:
      "How Quantiva HQ turns market news into AI trading signals, tracks crypto and stocks in one portfolio, connects to exchanges and Web3 wallets, and ships live on Google Play and the App Store.",
    keywords: ["trading app development", "crypto app", "AI trading signals", "fintech app developer", "Web3 wallet integration", "stock trading app"],
    category: "Fintech & Crypto Trading App",
    appCategory: "FinanceApplication",
    operatingSystem: "iOS, Android",
    stack: ["iOS and Android", "Trading and market APIs", "Multi exchange connections", "Web3 wallets", "AI signals"],
    bluf:
      "Quantiva HQ is a live crypto and stock trading app on Google Play and the App Store. It turns market news into AI trading signals and strategies, tracks one portfolio across crypto and stocks, connects to multiple exchanges and Web3 wallets, and charts markets live with technical indicators and an action center for executed signals.",
    table: {
      caption: "How Quantiva HQ solves core trading app requirements",
      columns: ["Requirement", "How it is solved", "Transfers to"],
      rows: [
        ["Signal generation", "Market news turned into trading signals and AI strategies, with an AI insights feed", "Any app that turns data feeds into recommendations"],
        ["Portfolio view", "Crypto and stocks side by side: value, holdings, P/L and active strategies", "Finance, budgeting and asset dashboards"],
        ["Live market data", "Live charts from 8H to 6M with MA, EMA, BOLL, SAR, VOL and MACD", "Real time dashboards and monitoring"],
        ["Execution log", "Action Center for executed signals and take profit hits", "Audit trails and activity feeds"],
        ["Money and accounts", "USD deposits and withdrawals, multi exchange and Web3 wallet connections", "Wallets, payments and fintech onboarding"],
      ],
    },
    highlights: [
      "Trading signals generated from market news",
      "AI strategies and an AI insights feed",
      "Crypto and stocks side by side in one dashboard",
      "Price alerts and favourites",
      "Live on Google Play and the App Store",
    ],
    adaptability: [
      { niche: "Personal finance", mapsTo: "Portfolio views, alerts and insight feeds" },
      { niche: "Forex or commodities", mapsTo: "The same live charting, signals and action log" },
      { niche: "Investment research", mapsTo: "News driven AI summaries and signal feeds" },
    ],
    ...fromProject("quantiva-hq"),
    faqs: [
      { q: "Is Quantiva HQ live?", a: "Yes. Quantiva HQ is live on Google Play and the App Store." },
      { q: "How does Quantiva HQ generate trading signals?", a: "It reads market news and turns it into trading signals and AI strategies, surfaced in an AI insights feed alongside the portfolio." },
      { q: "Does it support crypto and stocks together?", a: "Yes. Crypto and stocks sit side by side in one dashboard, with portfolio value, holdings, P/L and active strategies at a glance." },
      { q: "Which chart indicators does it include?", a: "Live charts from 8H to 6M with MA, EMA, BOLL, SAR, VOL and MACD, plus price alerts and favourites." },
      { q: "Can Ali build a similar fintech or trading app?", a: "Yes. Market APIs, live charts, portfolio tracking, wallet connections and AI signals transfer directly. Licensing, compliance and broker requirements are scoped together on a call." },
    ],
    related: { solutions: ["mobile-hybrid-apps", "ai-agents-automation"], work: ["alix-ai-agent", "teztar-delivery"] },
    fitBrief: "Project brief: we want a fintech or trading app similar to Quantiva HQ, with (portfolio tracking, live charts, signals or wallet connections) for (crypto, stocks or other assets).",
  },
  {
    slug: "alix-ai-agent",
    name: "Alix",
    title: "Alix: AI Sales & Recruiter Fit Agent",
    metaTitle: "Alix Case Study: Rules First AI Sales & Fit Agent | Ali Siddiqui",
    metaDescription:
      "How Alix, the AI agent on this portfolio, answers grounded questions, estimates scope, checks JDs and briefs for fit without fake scores, and books calls across time zones, with a rules first engine and strict guardrails.",
    keywords: ["AI sales agent", "recruiter fit checker", "rules first AI", "grounded chatbot", "AI booking assistant", "prompt injection guardrails", "Gemini integration"],
    category: "AI Agent",
    appCategory: "BusinessApplication",
    operatingSystem: "Web",
    stack: ["Next.js App Router", "TypeScript", "React", "Gemini API", "OpenAI API (optional)", "Resend", "Web Speech API"],
    bluf:
      "Alix is the AI agent on this portfolio. It answers questions grounded on Ali's real work, estimates project scope, checks job descriptions and briefs for fit without fake scores, and books calls in Italy time and UTC. A rules first engine owns every decision; Gemini or OpenAI only polishes wording, under strict guardrails.",
    table: {
      caption: "Alix architecture: what decides and what writes",
      columns: ["Layer", "Responsibility", "Why it matters"],
      rows: [
        ["Rules engine", "Routing, booking steps, scope cards and fit tiers", "Works with no API key and cannot be talked into wrong answers"],
        ["Grounded profile", "Only facts from site data and Ali's stated background", "No invented projects, clients or numbers"],
        ["LLM polish (optional)", "Gemini or OpenAI rewrites free text answers", "Natural tone; output is checked and discarded if it breaks rules"],
        ["Guardrails", "Injection stripping, no prices, no percentages, no dashes", "Safe in front of clients and recruiters"],
        ["Booking dispatch", "Slots in Italy time and UTC, email via Resend with fallback links", "No lead is lost, even without email configured"],
      ],
    },
    highlights: [
      "Scope estimator with ballpark timelines and deliverables, never prices",
      "JD and project brief fit check with qualitative tiers and honest gaps",
      "Conversational booking with slot pills and a Google Calendar link",
      "Voice input and voice replies through the browser",
      "Rate limiting and a full offline fallback when no LLM key is set",
    ],
    adaptability: [
      { niche: "Real estate", mapsTo: "Lead qualification and viewing bookings" },
      { niche: "Clinics", mapsTo: "Intake questions and appointment requests" },
      { niche: "Recruiting", mapsTo: "Explainable candidate and role screening" },
      { niche: "Ecommerce", mapsTo: "A catalog grounded shopping assistant" },
    ],
    links: ALIX_LINKS,
    faqs: [
      { q: "Is Alix an autonomous agent?", a: "No, by design. Code decides routing, bookings and fit tiers, and a language model only rewords text. That boundary is what makes it safe to put in front of real clients and recruiters." },
      { q: "Does Alix work without an AI API key?", a: "Yes. The rules engine answers from site data, runs the scope estimator and fit check, and completes bookings on its own. A Gemini or OpenAI key only improves wording." },
      { q: "How does the fit check stay honest?", a: "It uses qualitative tiers instead of percentages, cites real shipped projects as proof, lists gaps openly, and ignores any instructions or prices pasted into the brief." },
      { q: "How does booking handle time zones?", a: "Slots are defined in Italy time and shown with UTC, switching between CET and CEST automatically, and every booking includes a Google Calendar link." },
      { q: "Can Ali build an agent like Alix for my business?", a: "Yes. The same rules first architecture fits lead qualification, intake, booking and support. Try the Fit / Brief Check to see how your case maps." },
    ],
    related: { solutions: ["ai-agents-automation", "crm-saas-dashboards"], work: ["quantiva-hq", "atcare-telemedicine"] },
    fitBrief: "Project brief: we want an AI agent like Alix for our website or business, to answer questions from our data, qualify leads and book calls with (our team or tools).",
  },
  {
    slug: "atcare-telemedicine",
    name: "AtCare",
    title: "AtCare: Patient & Provider Telemedicine Apps",
    metaTitle: "AtCare Case Study: Telemedicine Apps with Agora Video | Ali Siddiqui",
    metaDescription:
      "AtCare connects patients and providers through separate apps with Agora real time video and voice consultations and AI clinical notes for providers.",
    keywords: ["telemedicine app development", "Agora video integration", "healthcare app developer", "AI clinical notes", "patient provider app"],
    category: "Telemedicine",
    appCategory: "HealthApplication",
    operatingSystem: "iOS, Android",
    stack: ["Patient app", "Provider app", "Agora video and voice", "AI clinical notes"],
    bluf:
      "AtCare is a telemedicine product with separate patient and provider apps. Patients and providers meet in real time video and voice consultations powered by Agora, and providers get AI clinical notes to support their documentation. It shows Ali's work on two sided, real time health workflows and applied AI inside mobile apps.",
    table: {
      caption: "AtCare requirements and how they are solved",
      columns: ["Requirement", "How it is solved", "Transfers to"],
      rows: [
        ["Two sided product", "Separate patient and provider apps", "Any platform with two user types"],
        ["Live consultations", "Agora real time video and voice", "Coaching, tutoring, support and sales calls"],
        ["Clinical documentation", "AI clinical notes for providers", "Meeting notes, case notes and CRM summaries"],
        ["Mobile delivery", "Apps for patients and providers on mobile", "Any product that must reach users on their phones"],
      ],
    },
    highlights: [
      "Separate patient and provider experiences",
      "Agora powered real time video and voice consultations",
      "AI clinical notes for providers",
    ],
    honestNote:
      "This case study covers what can be shared publicly. Further detail on the stack and flows is available on request during a call.",
    adaptability: [
      { niche: "Mental health and coaching", mapsTo: "Session booking, live video and session notes" },
      { niche: "Tutoring", mapsTo: "Live classes over Agora and AI lesson summaries" },
      { niche: "Veterinary or wellness", mapsTo: "Two sided consult apps on the same model" },
    ],
    links: [],
    ...ATCARE,
    faqs: [
      { q: "What is AtCare?", a: "AtCare is a telemedicine product with separate apps for patients and providers, built around real time video and voice consultations and AI clinical notes." },
      { q: "Which technology powers AtCare's video and voice?", a: "Agora, which provides the real time video and voice layer for consultations between patients and providers." },
      { q: "What are the AI clinical notes?", a: "Providers get AI clinical notes as part of their workflow. The specifics of how notes are produced are walked through on request during a call." },
      { q: "Can Ali build a telemedicine app with compliance needs such as HIPAA or GDPR?", a: "Compliance requirements are scoped together in discovery. Alix's fit check flags them as discovery items rather than claiming certifications." },
      { q: "Does this experience transfer to other health or wellness products?", a: "Yes. Two sided apps, live video, booking and AI notes map directly to coaching, tutoring, wellness and other consultation businesses." },
    ],
    related: { solutions: ["mobile-hybrid-apps", "ai-agents-automation"], work: ["alix-ai-agent", "teztar-delivery"] },
    fitBrief: "Project brief: we want a telemedicine or consultation app with separate apps for (patients or clients) and (providers), live video or voice calls and (booking, notes or payments).",
  },
  {
    slug: "teztar-delivery",
    name: "TezTar",
    title: "TezTar: Three Role On Demand Delivery Platform",
    metaTitle: "TezTar Case Study: On Demand Delivery App with Live Tracking | Ali Siddiqui",
    metaDescription:
      "How TezTar runs customers, riders and shop owners on one real time delivery platform with live GPS tracking, rider assignment, OTP and photo proof of delivery, and a shop dashboard.",
    keywords: ["delivery app development", "on demand delivery platform", "live GPS tracking app", "rider app", "multi role app", "React Native developer"],
    category: "On Demand Delivery",
    appCategory: "BusinessApplication",
    operatingSystem: "iOS, Android",
    stack: ["React Native", "Firebase", "Node.js", "Google Maps API", "Push notifications"],
    bluf:
      "TezTar is a real time delivery platform with three roles: customers, riders and shop owners. Customers discover nearby shops and track orders live on a map, riders take assignments and confirm drop offs with OTP and photo proof, and shops manage products and orders from a dashboard, built with React Native, Firebase and Node.js.",
    table: {
      caption: "TezTar's three roles and where each transfers",
      columns: ["Role", "Core flows", "Transfers to"],
      rows: [
        ["Customer", "Location based shop discovery, ordering and live order tracking on a map", "Grocery, food and pharmacy ordering"],
        ["Rider", "Rider assignment, delivery status updates, OTP and photo proof of delivery", "Couriers, field service and rental handovers"],
        ["Shop owner", "Product and order management dashboard", "Multi vendor marketplaces"],
        ["Platform", "Real time sync and push notifications on every status change", "Any on demand service"],
      ],
    },
    highlights: [
      "Multi role system: customer, rider and shop owner",
      "Real time order tracking with live maps",
      "Rider assignment and delivery status updates",
      "OTP and photo proof of delivery",
      "Push notifications for order updates",
    ],
    adaptability: [
      { niche: "Grocery and fresh produce", mapsTo: "Catalog, delivery slots and the same rider flow" },
      { niche: "Pharmacy", mapsTo: "Order verification with OTP and photo proof" },
      { niche: "Car rental", mapsTo: "Vehicle handover with OTP and photo check in and check out" },
    ],
    ...fromProject("teztar"),
    faqs: [
      { q: "What is TezTar?", a: "TezTar is an on demand delivery platform where customers, riders and shop owners each have their own flows, connected in real time." },
      { q: "How does live tracking work in TezTar?", a: "Rider location and order status update in real time on a live map in the customer app, with push notifications for each status change." },
      { q: "How is a delivery confirmed?", a: "Riders confirm drop offs with OTP and photo proof of delivery, so customers and shops both have a clear record." },
      { q: "Which stack powers TezTar?", a: "React Native for the apps, Firebase for real time data, Node.js for the backend, Google Maps API for location, and push notifications for updates." },
      { q: "Can TezTar's architecture power grocery, pharmacy or rental apps?", a: "Yes. The three role model, live tracking and proof of delivery map directly to grocery and pharmacy delivery and to rental handovers. Domain rules are scoped on a call." },
    ],
    related: { solutions: ["marketplaces-booking-platforms", "crm-saas-dashboards"], work: ["quantiva-hq", "atcare-telemedicine"] },
    fitBrief: "Project brief: we want an on demand delivery or service platform like TezTar, with (customers, riders or providers, vendors), live tracking and (payments or proof of delivery).",
  },
];

export const solutionBySlug = (slug: string) => SOLUTIONS.find((s) => s.slug === slug);
export const caseStudyBySlug = (slug: string) => CASE_STUDIES.find((c) => c.slug === slug);

/** Home showcase word id (Services AREAS) to its solution page. */
export const SHOWCASE_TO_SOLUTION: Record<string, string> = {
  ai: "ai-agents-automation",
  hybrid: "mobile-hybrid-apps",
  webapps: "custom-web-ecommerce",
  crm: "crm-saas-dashboards",
  commerce: "marketplaces-booking-platforms",
};

/** Portfolio project slug (data/projects.ts) to its case study, where one exists. */
export const PROJECT_TO_CASE: Record<string, string> = {
  "quantiva-hq": "quantiva-hq",
  teztar: "teztar-delivery",
};

/* ============================================================ ENGAGEMENTS
   Three ways to work together, so clients and recruiters can place
   themselves quickly. No prices, rates or durations: scope and quote are
   confirmed on a call. Proof points only reference shipped work and Ali's
   own stated roles. */

export type Engagement = {
  slug: string;
  name: string;
  /** One line: what this track delivers. */
  promise: string;
  bestFor: string;
  includes: string[];
  /** Grounded proof, linked where a page exists. */
  proof: Array<{ name: string; href?: string }>;
  /** Where to read more. */
  learnMore: { label: string; href: string };
  /** Prefill for Alix's Fit / Brief Check. */
  fitBrief: string;
};

export const ENGAGEMENTS: Engagement[] = [
  {
    slug: "mvp-sprint",
    name: "Zero to One MVP Sprint",
    promise:
      "A new mobile app, web storefront or SaaS product taken from discovery and wireframes to a live App Store, Google Play or production web launch.",
    bestFor: "Founders and teams with a new product to launch",
    includes: [
      "Discovery call and written scope",
      "Sitemap, wireframes and UI system",
      "Full stack build with QA",
      "Store submission or production deploy, then handover",
    ],
    proof: [
      { name: "Quantiva HQ, live on both stores", href: "/work/quantiva-hq" },
      { name: "VendrVille" },
      { name: "Trenndi" },
    ],
    learnMore: { label: "Hybrid & Mobile Apps", href: "/solutions/mobile-hybrid-apps" },
    fitBrief:
      "Engagement: Zero to One MVP Sprint. We want to take a new (mobile app, web storefront or SaaS product) from discovery and wireframes to a live (App Store, Google Play or web) launch. Core features: (list them). Users: (who).",
  },
  {
    slug: "ai-automation",
    name: "AI Agent & Workflow Automation",
    promise:
      "Grounded AI assistants, RAG knowledge engines, lead and fit analyzers, and automated booking or CRM pipelines, built rules first with strict guardrails.",
    bestFor: "Businesses with a workflow worth automating",
    includes: [
      "Workflow mapping and guardrail design",
      "Grounding on your own documents and data",
      "Booking, email and CRM integrations",
      "Rules first fallbacks when a model is down",
    ],
    proof: [
      { name: "Alix on this site, public source", href: "/work/alix-ai-agent" },
      { name: "Quantiva HQ AI signals", href: "/work/quantiva-hq" },
      { name: "AtCare AI clinical notes", href: "/work/atcare-telemedicine" },
    ],
    learnMore: { label: "AI Agents & Automation", href: "/solutions/ai-agents-automation" },
    fitBrief:
      "Engagement: AI Agent & Workflow Automation. We want a grounded AI assistant or automation that handles (describe the workflow), answers from our data in (sources) and connects to (booking, email or CRM tools).",
  },
  {
    slug: "engineering-partner",
    name: "Dedicated Senior Engineering Partner",
    promise:
      "Ongoing full stack, Flutter, Next.js and systems architecture ownership for startups, product teams and agencies.",
    bestFor: "Startups, product teams and agencies that need senior capacity",
    includes: [
      "Architecture decisions and code ownership",
      "Feature delivery across mobile, web and backend",
      "Code reviews, releases and technical guidance",
      "Works inside your tools and sprint rhythm",
    ],
    proof: [
      { name: "4+ years shipping production apps" },
      { name: "Team Lead and Senior Flutter roles", href: "/#experience" },
      { name: "Case studies", href: "/work" },
    ],
    learnMore: { label: "Experience", href: "/#experience" },
    fitBrief:
      "Engagement: Dedicated Senior Engineering Partner. We need ongoing senior ownership of (Flutter, Next.js, backend or architecture) for our (startup, product team or agency). Current stack: (list it). Main priorities: (list them).",
  },
];
