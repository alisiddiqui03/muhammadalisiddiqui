/* ==========================================================================
   Alix fit profile: the ONLY facts the Fit / Brief Check may use.

   Two kinds of source, kept apart on purpose:
     1. OWNER_STATED: background Ali supplied himself on 2026-12-12 (years,
        app count, roles, education, libraries and integrations). It is not
        on the public site yet; edit it here if anything changes.
     2. Project proof: every "proof" line names a project in data/projects.ts
        and only repeats what that entry says.

   Honesty boundaries (enforced by fitAnalyzer.ts, and restated to any
   language model): never invent builds, industries, clients, employers,
   metrics, percentages, tools or prices beyond this file.
   No dash characters anywhere in this file's user facing strings.
   ========================================================================== */

export const OWNER_STATED = {
  experience: "4+ years building software",
  shipped: "8+ production mobile and web apps",
  domains: ["fintech and trading", "telemedicine", "delivery", "ecommerce", "CRM", "web platforms"],
  roles: ["Team Lead", "Senior Flutter Developer"],
  education: ["M.Sc. in Data Science, University of Catania (Italy)", "B.S. in Computer Science"],
  location: "Italy, working remotely",
} as const;

export type BucketId = "mobile" | "web" | "ai" | "payments";

export type Bucket = {
  id: BucketId;
  title: string;
  /** Lowercase terms that signal this bucket in a JD or brief. */
  signals: string[];
  /** Short grounded proof lines, strongest first. */
  proof: string[];
};

export const BUCKETS: Bucket[] = [
  {
    id: "mobile",
    title: "Mobile & Cross Platform Engineering",
    signals: [
      "flutter", "dart", "mobile", "ios", "android", "cross platform", "cross-platform", "hybrid", "react native",
      "bloc", "cubit", "getx", "provider", "riverpod", "state management", "app store", "play store", "store release",
      "firebase", "push notification",
    ],
    proof: [
      "Senior Flutter and Team Lead experience shipping Android and iOS apps with Bloc/Cubit and GetX",
      "Quantiva HQ, a live crypto and stock trading app on Google Play and the App Store",
      "TezTar, a real time delivery app with customer, rider and shop roles (React Native, Firebase)",
      "AtCare, patient and provider telemedicine apps with Agora real time video and voice",
      "Flutter apps for bookings, travel, fantasy sports and luxury retail (MD Scents)",
    ],
  },
  {
    id: "web",
    title: "Web, Frontend & Full Stack Systems",
    signals: [
      "next.js", "nextjs", "react", "typescript", "javascript", "frontend", "front end", "full stack", "fullstack",
      "node", "node.js", "rest", "api", "graphql", "postgres", "postgresql", "mongodb", "mysql", "crm", "dashboard",
      "admin panel", "saas", "web app", "storefront", "ecommerce", "e-commerce", "woocommerce", "wordpress", "php",
      "aws", "docker", "ci/cd", "shopify", "wix", "website", "ui/ux", "landing page",
    ],
    proof: [
      "Trenndi, a live ecommerce storefront built with React and Vite",
      "Custom CRMs, admin panels and SaaS dashboards with Next.js, Node.js, PostgreSQL and MongoDB",
      "Ecommerce stores with catalog, checkout and order management (ShoesZilla, Marhaba, car parts store)",
      "DF Detailing, a bilingual booking focused website for an auto detailing studio",
      "Shopify and Wix storefront setup, theme customization and payment or AI integrations",
    ],
  },
  {
    id: "ai",
    title: "Applied AI, Data & Automation",
    signals: [
      "ai", "llm", "gpt", "openai", "gemini", "claude", "rag", "retrieval", "embedding", "vector", "chatbot",
      "conversational", "agent", "agentic", "prompt", "nlp", "machine learning", "ml", "data science", "data pipeline",
      "etl", "python", "fastapi", "flask", "pandas", "analytics", "automation", "recommendation", "signals",
    ],
    proof: [
      "News based AI trading signals and AI strategies in Quantiva HQ",
      "Conversational AI and agentic workflows, including this grounded assistant (Alix)",
      "AI clinical notes for providers in the AtCare telemedicine apps",
      "Python APIs and data pipelines, backed by an M.Sc. in Data Science (University of Catania)",
    ],
  },
  {
    id: "payments",
    title: "Payments, Real Time & Domain Workflows",
    signals: [
      "payment", "payments", "stripe", "paypal", "clover", "in app purchase", "in-app purchase", "iap", "subscription",
      "checkout", "wallet", "web3", "crypto", "real time", "real-time", "realtime", "live", "chat", "video", "agora",
      "websocket", "tracking", "maps", "location", "booking", "appointment", "orders", "notifications",
    ],
    proof: [
      "Stripe, PayPal, Clover and in app purchase integrations (beauty bookings app with Stripe and PayPal)",
      "Real time flows: live order tracking with maps (TezTar), live scoring (fantasy sports), live charts (Quantiva HQ)",
      "Agora powered live media, trading and market APIs, and Web3 wallet integrations",
      "Multi step booking, ordering and wallet flows across delivery, travel and sports apps",
    ],
  },
];

/** Industries with real builds behind them, and the proof for each. */
export const KNOWN_DOMAINS: Array<{ id: string; label: string; signals: string[]; proof: string }> = [
  { id: "fintech", label: "fintech and trading", signals: ["fintech", "trading", "trader", "stocks", "crypto", "brokerage", "investment", "portfolio tracking", "banking", "finance"], proof: "Quantiva HQ, live on Google Play and the App Store" },
  { id: "delivery", label: "delivery and logistics", signals: ["delivery", "courier", "rider", "driver", "dispatch", "logistics", "last mile", "fleet"], proof: "TezTar, with customer, rider and shop roles and live tracking" },
  { id: "ecommerce", label: "ecommerce and retail", signals: ["ecommerce", "e-commerce", "store", "shop", "retail", "catalog", "cart", "marketplace", "products"], proof: "Trenndi, ShoesZilla, Marhaba and MD Scents" },
  { id: "health", label: "telemedicine", signals: ["telemedicine", "telehealth", "doctor", "patient", "clinic", "medical", "healthcare", "health"], proof: "AtCare, patient and provider telemedicine apps with Agora video and AI clinical notes" },
  { id: "crm", label: "CRM and SaaS", signals: ["crm", "saas", "b2b", "lead management", "pipeline", "admin panel", "back office", "erp", "dashboard"], proof: "CRM and SaaS dashboards, one of his three focus areas" },
  { id: "booking", label: "bookings and services", signals: ["booking", "appointment", "salon", "beauty", "reservation", "scheduling"], proof: "a Flutter booking app for beauty services with Stripe and PayPal" },
  { id: "travel", label: "travel", signals: ["travel", "tour", "trip", "hotel", "tourism"], proof: "Trippy, a Flutter travel and booking app with location tracking" },
  { id: "sports", label: "sports and gaming", signals: ["fantasy", "sports", "tournament", "league"], proof: "a fantasy sports app with wallet and live scoring" },
  { id: "local", label: "local discovery", signals: ["vendor", "vendors", "events", "nearby", "local businesses", "food truck"], proof: "VendrVille, for local vendors and events" },
  { id: "automotive_web", label: "automotive websites", signals: ["car detailing", "auto detailing", "car parts", "auto parts"], proof: "DF Detailing and a car parts ecommerce store (web)" },
];

/** Tools with real evidence behind them (profile, site data or owner statement). */
export const KNOWN_TOOLS = [
  "flutter", "dart", "android", "ios", "bloc", "cubit", "getx", "firebase", "react native", "rest", "graphql",
  "stripe", "paypal", "clover", "in app purchase", "agora", "web3", "google maps", "next.js", "react", "typescript",
  "javascript", "node.js", "python", "postgresql", "mongodb", "mysql", "aws", "docker", "git", "wordpress",
  "woocommerce", "php", "vite", "llm", "openai", "gemini", "rag", "shopify", "wix",
];

/**
 * Technologies a JD may ask for that are NOT in the profile. Matching one is
 * reported as "new, confirm on a call", never claimed.
 */
export const UNVERIFIED_TOOLS: Array<{ label: string; re: RegExp }> = [
  { label: "Rust", re: /\brust\b/i },
  { label: "Go", re: /\bgolang\b|\bgo (developer|engineer|backend|services?|microservices)\b|\b(in|with|and|or) go\b(?!\s+(to|live|through|back|ahead|over))/i },
  { label: "Java", re: /\bjava\b(?!script)/i },
  { label: "Spring", re: /\bspring( boot)?\b/i },
  { label: "Kotlin (native Android)", re: /\bkotlin\b|jetpack compose/i },
  { label: "Swift (native iOS)", re: /\bswift(ui)?\b/i },
  { label: "C#/.NET", re: /\bc#|\.net\b|\basp\.net\b/i },
  { label: "C++", re: /\bc\+\+/i },
  { label: "Ruby on Rails", re: /\bruby\b|\brails\b/i },
  { label: "Laravel", re: /\blaravel\b/i },
  { label: "Django", re: /\bdjango\b/i },
  { label: "Angular", re: /\bangular\b/i },
  { label: "Vue", re: /\bvue(\.js)?\b|\bnuxt\b/i },
  { label: "Svelte", re: /\bsvelte\b/i },
  { label: "Kubernetes", re: /\bkubernetes\b|\bk8s\b/i },
  { label: "Terraform", re: /\bterraform\b/i },
  { label: "GCP / Azure", re: /\bgcp\b|google cloud|\bazure\b/i },
  { label: "Solidity / smart contracts", re: /\bsolidity\b|smart contracts?/i },
  { label: "Unity / game engines", re: /\bunity\b|\bunreal\b/i },
  { label: "TensorFlow / PyTorch model training", re: /\btensorflow\b|\bpytorch\b|model training|fine ?tun/i },
  { label: "Computer vision", re: /computer vision|\bopencv\b|object detection/i },
  { label: "Salesforce", re: /\bsalesforce\b/i },
  { label: "SAP", re: /\bsap\b/i },
  { label: "Embedded / IoT / BLE", re: /\bembedded\b|\biot\b|bluetooth|\bble\b|firmware/i },
  { label: "AR / VR", re: /\bar\/vr\b|augmented reality|virtual reality|\bar ?kit\b|\barcore\b/i },
];

/** Requirements that always need scoped discovery, whatever the stack. */
export const SPECIALIZED: Array<{ label: string; re: RegExp }> = [
  { label: "regulatory compliance (HIPAA, GDPR, PCI or similar)", re: /\bhipaa\b|\bpci\b|\bgdpr\b|\bsoc ?2\b|compliance|regulat/i },
  { label: "hardware or device integration", re: /hardware|sensor|device integration|wearable|\bobd\b/i },
  { label: "large scale ML or model training", re: /model training|train (our|a) model|fine ?tun|mlops/i },
  { label: "security clearance or on site only work", re: /clearance|on ?site only|must relocate|in office \d|office based/i },
];
