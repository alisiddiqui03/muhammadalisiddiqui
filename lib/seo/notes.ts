/* ==========================================================================
   ENGINEERING NOTES: the single source for /notes, /notes/[slug], their
   JSON-LD, the sitemap, llms.txt, llms-full.txt and IndexNow.

   Honesty rules, the same as the rest of the catalog:
   - Facts about a build come only from data/projects.ts, lib/seo/catalog.ts,
     the Alix source code on this site, or Ali's own statements (Quantiva HQ:
     Binance.US and Alpaca streams, KYC; roles; 2026-12-12 and 2026-12-13).
   - Where a note recommends a technique the build is not publicly known to
     use, it is written as the recommended approach, never as a claim about
     the client app. Each note says plainly which is which in `grounding`.
   - Comparison tables are qualitative. No invented metrics, benchmarks,
     conversion rates or percentages.
   House style: no dash characters in any visible string (slugs aside).
   ========================================================================== */

import type { DataTable, Faq } from "./catalog";

export type NoteTopic = "AI Agents" | "Mobile Architecture" | "Fintech & Real Time";

export type NoteSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type Note = {
  slug: string;
  title: string;
  /** One line under the title on cards. */
  dek: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  topic: NoteTopic;
  /** Direct answer, 40 to 70 words, written to be quoted as is. */
  bluf: string;
  /** What is shipped fact versus recommended pattern. */
  grounding: string;
  table: DataTable;
  sections: NoteSection[];
  faqs: Faq[];
  /** Related case study slug (lib/seo/catalog.ts). */
  caseStudy: string;
  /** Related solution slug. */
  solution: string;
  fitBrief: string;
  published: string;
  modified: string;
};

export const NOTES: Note[] = [
  {
    slug: "deterministic-ai-sales-agent-architecture",
    title: "Building a Deterministic AI Sales and Fit Agent Without Hallucinations",
    dek: "How Alix keeps every decision in code, grounds every claim in real work, and books calls inside the conversation.",
    metaTitle: "Deterministic AI Sales Agent Architecture in Next.js | Ali Siddiqui",
    metaDescription:
      "A teardown of Alix, a rules first AI sales and fit agent: deterministic routing, grounded portfolio facts, qualitative fit tiers, output guardrails and in chat call booking in Next.js.",
    keywords: ["deterministic AI agent", "AI sales agent architecture", "hallucination free chatbot", "grounded AI assistant", "rules first AI", "Next.js AI agent", "AI lead qualification"],
    topic: "AI Agents",
    bluf:
      "A sales or fit agent stops hallucinating when the language model is no longer allowed to decide anything. In Alix, code owns routing, booking steps, scope estimates and fit tiers; every claim comes from a fixed, grounded profile of real work; and a model only rewrites wording, with any output that breaks the rules thrown away in favour of the deterministic answer.",
    grounding:
      "Everything here describes Alix as it runs on this site. The engine, analyzer and guardrails are in the public source repository linked from the Alix case study.",
    table: {
      caption: "Unconstrained wrapper chatbots compared with grounded deterministic fit agents",
      columns: ["Criterion", "Unconstrained wrapper chatbot", "Grounded deterministic fit agent"],
      rows: [
        ["Hallucination risk", "High: the model can invent projects, prices or availability", "Low: claims come only from a fixed dataset, and numbers and prices are never generated"],
        ["Lead qualification", "Free form chat with no consistent structure", "Structured: a sanitized brief is mapped to known capabilities with an explainable tier and honest gaps"],
        ["Latency", "Every reply waits on a model call", "Routing and answers are computed in code; the model call is optional polish and is skipped on failure"],
        ["Booking conversion", "Depends on the visitor finding a contact form afterwards", "Booking is a step inside the conversation: name, email, brief and a time slot"],
      ],
    },
    sections: [
      {
        heading: "The core rule: the model never decides",
        paragraphs: [
          "Most website chatbots are a prompt wrapped around a model. The model decides what the visitor wants, what to say and whether to promise something. That is where hallucinations come from: there is nothing between the model and the visitor.",
          "Alix inverts that. A rules engine reads each message and routes it to a known intent: a question about the work, a scope estimate, a fit check or a booking. Each route produces a complete, correct answer from code alone. Only after that answer exists can a model rewrite its wording.",
        ],
        bullets: [
          "Routing, booking steps, scope estimates and fit tiers are deterministic functions",
          "The agent works fully with no model API key configured",
          "A model call that fails, times out or breaks a rule is simply discarded",
        ],
      },
      {
        heading: "Grounding: a fixed profile instead of open knowledge",
        paragraphs: [
          "Every factual statement Alix can make comes from a small, typed dataset: the shipped projects on this site, the solution and case study catalog, and background Ali has stated himself. Projects, clients, employers and metrics that are not in that dataset cannot appear in an answer, because no code path produces them.",
          "When the model is used, it receives that same dataset as its only knowledge and is told to answer from it. The grounding is enforced by the architecture, not by trusting the prompt.",
        ],
      },
      {
        heading: "Fit analysis without fake scores",
        paragraphs: [
          "The fit check takes a pasted job description or project brief and maps it to capability areas with matched proof from real projects. It returns a qualitative tier with the strengths it found and the gaps it could not cover, instead of a percentage that would imply precision it does not have.",
          "Before analysis, the brief is sanitized: too short or nonsensical input is rejected, and instruction style text and pricing text are stripped, so a brief cannot talk the agent into a different answer.",
        ],
        bullets: [
          "Qualitative tiers, never percentages",
          "Each strength cites a real shipped project",
          "Gaps are listed openly and framed as discovery items",
          "Prompt injection attempts are treated as data and removed",
        ],
      },
      {
        heading: "Output guardrails",
        paragraphs: [
          "Every reply, whether written by code or polished by a model, passes the same filters before it reaches the visitor. Prices and percentages are never allowed through, formatting is normalized, and model output that drifts from the deterministic answer is replaced by it.",
          "Requests to the agent and the booking endpoint are rate limited per address, so a script cannot hammer the model or the inbox.",
        ],
      },
      {
        heading: "Booking inside the conversation",
        paragraphs: [
          "The point of a sales agent is a conversation that ends in a call. Alix collects a name, email and short brief, then offers time slots defined in Italy time and shown with UTC, switching between CET and CEST automatically. The confirmation includes a Google Calendar link.",
          "The lead is emailed through Resend. If email is not configured, the booking still completes: the lead is logged and the visitor gets prefilled WhatsApp and email links, so no lead is lost.",
        ],
      },
      {
        heading: "How it is built in Next.js",
        paragraphs: [
          "Alix runs on the Next.js App Router: one API route handles chat and fit check requests, the rules engine and analyzer are plain TypeScript modules, and the model layer supports Gemini with an OpenAI fallback. The chat drawer adds voice input and spoken replies through the browser's Web Speech API.",
        ],
      },
    ],
    faqs: [
      { q: "What makes an AI agent deterministic?", a: "Code owns every decision that matters, such as routing, prices, eligibility and booking steps, and produces a complete answer on its own. A language model may only reword that answer, and its output is discarded if it breaks a rule." },
      { q: "Can a deterministic agent still sound natural?", a: "Yes. The deterministic answer is correct but plain; an optional model pass rewrites the wording for tone. If that pass fails or drifts, the plain answer is used, so tone never costs accuracy." },
      { q: "How does Alix stop prompt injection in a pasted brief?", a: "The brief is treated as data. Before analysis, instruction style text and pricing text are stripped, and the analyzer only maps what remains to known capabilities. Nothing in the brief can change how the agent behaves." },
      { q: "Can this architecture work for other businesses?", a: "Yes. The same pattern fits lead qualification, intake, appointment booking and support for real estate, clinics, recruiting and ecommerce. The grounded dataset and the booking targets change; the guardrails stay." },
    ],
    caseStudy: "alix-ai-agent",
    solution: "ai-agents-automation",
    fitBrief:
      "Project brief: we want a deterministic AI agent like Alix for (our website or business) to answer from our data, qualify leads and book calls with (our team or tools).",
    published: "2026-12-13",
    modified: "2026-12-13",
  },
  {
    slug: "three-role-delivery-app-architecture",
    title: "Architecting a Three Role Delivery Ecosystem with Live GPS and Proof of Delivery",
    dek: "System design lessons from TezTar: customers, riders and shop owners on one real time platform.",
    metaTitle: "Three Role Delivery App Architecture: Live GPS and Proof of Delivery | Ali Siddiqui",
    metaDescription:
      "System design lessons from TezTar, a delivery platform for customers, riders and shop owners: role separation, live location streams, rider dispatch, and OTP plus photo proof of delivery.",
    keywords: ["delivery app architecture", "multi role app design", "rider app", "live GPS tracking", "proof of delivery OTP", "on demand delivery platform", "React Native Firebase"],
    topic: "Mobile Architecture",
    bluf:
      "A three role delivery platform works best as dedicated workflows over one shared core. Customers, riders and shop owners each get an experience built for their job, while one backend owns orders, assignment and status. Live location is a stream, not a request, and every drop off is closed with OTP and photo proof so customers and shops share one record.",
    grounding:
      "TezTar facts come from the project record: three roles, live map tracking, rider assignment, OTP and photo proof of delivery, a shop dashboard and push notifications, built with React Native, Firebase, Node.js and the Google Maps API, with separate customer and delivery services codebases. Techniques marked as the pattern are general guidance.",
    table: {
      caption: "Single app monolith compared with dedicated role workflows over a shared core",
      columns: ["Criterion", "Single app monolith", "Dedicated role workflows with shared core"],
      rows: [
        ["Rider UX", "Riders navigate around customer and shop screens they never use", "A focused rider flow: assignment, navigation, status and proof of delivery"],
        ["State isolation", "Role checks spread through shared screens and shared state", "Each workflow holds only its own state; the shared core owns orders and status"],
        ["Offline resilience", "One app must handle every role's edge cases at once", "Each workflow can cache and retry what its role needs, such as a rider's active job"],
        ["Release velocity", "Any change ships to every role and is tested against all of them", "Role workflows ship independently against a stable shared contract"],
      ],
    },
    sections: [
      {
        heading: "Three jobs, three workflows",
        paragraphs: [
          "TezTar serves three people with very different jobs. Customers discover nearby shops, order and track delivery. Riders accept assignments, navigate and confirm drop offs. Shop owners manage products and incoming orders from a dashboard.",
          "TezTar keeps the customer experience and the delivery side in separate codebases over one backend. That keeps each experience focused and lets the rider flow stay fast and simple, which matters most for someone using the app on the road.",
        ],
      },
      {
        heading: "One shared core owns the truth",
        paragraphs: [
          "Orders, assignments and statuses live in one place. Every app reads and writes through the same backend, so a status change made by a rider is the status the customer and the shop see. TezTar uses Firebase for real time data and Node.js on the backend.",
          "The pattern is to treat order status as a small, explicit state machine: placed, accepted, assigned, picked up, delivered. Each role may only move an order along the transitions it owns, which prevents impossible states such as a delivered order with no rider.",
        ],
        bullets: [
          "Customer: places and tracks orders",
          "Shop owner: accepts orders and manages products",
          "Rider: picks up, delivers and closes with proof",
        ],
      },
      {
        heading: "Live location is a stream",
        paragraphs: [
          "Customers in TezTar watch the rider on a live map, with push notifications on each status change. Location works best as a stream the rider app publishes and the customer app subscribes to, rather than something the customer app keeps asking for.",
          "The pattern is to publish location at a sensible interval while a job is active and stop when it ends, and to smooth the marker on the customer side so the map moves naturally between updates. That keeps the experience live without draining the rider's battery.",
        ],
      },
      {
        heading: "Dispatch and assignment",
        paragraphs: [
          "Rider assignment connects the shop's accepted order to an available rider and updates every party at once. Because assignment is a backend decision written to the shared core, the rider, customer and shop all see the same assignment at the same moment.",
        ],
      },
      {
        heading: "Proof of delivery: OTP plus photo",
        paragraphs: [
          "Disputes in delivery come from one question: did it arrive? TezTar closes each drop off with two proofs. The customer shares a one time code with the rider, which confirms the right person received the order, and the rider takes a photo, which records what was handed over and where.",
          "Both are attached to the order, so customers and shops have the same clear record, and the pattern carries over directly to pharmacy deliveries, couriers and vehicle handovers.",
        ],
      },
    ],
    faqs: [
      { q: "Should a delivery platform be one app or several?", a: "When roles do very different work, dedicated workflows over one shared backend usually serve them better. Each experience stays focused, and the shared core keeps orders and status consistent across all of them." },
      { q: "How does live rider tracking work?", a: "The rider app publishes location while a job is active and the customer app subscribes to it, so the map updates in real time. Push notifications mark each status change." },
      { q: "Why use both OTP and a photo for proof of delivery?", a: "The code confirms the right person received the order, and the photo records what was delivered and where. Together they give customers and shops one clear record when questions come up." },
      { q: "Does this architecture work for grocery, pharmacy or rentals?", a: "Yes. The three role model, live tracking and proof of delivery map directly to grocery and pharmacy delivery, couriers and rental handovers. Domain rules are scoped on a call." },
    ],
    caseStudy: "teztar-delivery",
    solution: "marketplaces-booking-platforms",
    fitBrief:
      "Project brief: we want an on demand delivery or service platform with (customers, riders or providers, vendors), live tracking and (payments or proof of delivery).",
    published: "2026-12-13",
    modified: "2026-12-13",
  },
  {
    slug: "real-time-market-streams-fintech-flutter",
    title: "Real Time Market Streams, KYC, and Multi Asset Charts in Flutter",
    dek: "Engineering lessons from Quantiva HQ on live crypto and stock feeds, chart performance and compliance onboarding.",
    metaTitle: "Real Time Market Streams and KYC in Flutter Fintech Apps | Ali Siddiqui",
    metaDescription:
      "Engineering lessons from Quantiva HQ, a live crypto and stock trading app: Binance.US and Alpaca market streams, smooth multi asset charts in Flutter, and KYC onboarding.",
    keywords: ["Flutter fintech app", "real time market data Flutter", "Binance.US API", "Alpaca API", "WebSocket streams Flutter", "KYC onboarding app", "crypto trading app development"],
    topic: "Fintech & Real Time",
    bluf:
      "Live market data in a Flutter app should arrive over WebSocket streams, be parsed away from the UI thread, and reach the screen at a throttled rate the eye can use. Quantiva HQ combines Binance.US and Alpaca streams with KYC onboarding and live multi asset charts; the pattern is streams in, batched updates out, and trading gated behind verified identity.",
    grounding:
      "Quantiva HQ facts come from the live store listings and Ali's own statements: Binance.US and Alpaca market streams, KYC, AI signals from market news, crypto and stocks in one portfolio, and live charts from 8H to 6M with MA, EMA, BOLL, SAR, VOL and MACD. It is a client build under NDA, so throttling and isolate parsing are described as the recommended pattern, not as the app's internals.",
    table: {
      caption: "Polling REST endpoints compared with throttled WebSocket streams and isolate parsing",
      columns: ["Criterion", "Polling REST endpoints", "Throttled WebSocket streams with isolate parsing"],
      rows: [
        ["Frame rate", "Bursty: large responses parsed on the UI thread can cause dropped frames", "Smooth: parsing runs off the UI thread and the screen updates at a fixed, throttled rate"],
        ["Battery impact", "Repeated requests keep the radio busy even when nothing changed", "One open connection pushes only what changed"],
        ["Data freshness", "Only as fresh as the polling interval", "Prices arrive as the market moves; the UI shows the latest value each frame"],
        ["Error recovery", "Each failed request is retried on its own", "Reconnect with backoff, then resubscribe and resync from a snapshot"],
      ],
    },
    sections: [
      {
        heading: "What the app has to do",
        paragraphs: [
          "Quantiva HQ is a crypto and stock trading app live on Google Play and the App Store. It turns market news into trading signals and AI strategies, shows crypto and stocks side by side in one portfolio, and charts markets live from 8H to 6M with MA, EMA, BOLL, SAR, VOL and MACD. Market data comes from Binance.US and Alpaca, and onboarding includes KYC.",
          "That combination is demanding on a phone: many symbols updating at once, charts that must stay smooth, and money flows that must never show a stale or wrong number.",
        ],
      },
      {
        heading: "Streams in, not polling",
        paragraphs: [
          "Both Binance.US and Alpaca offer streaming market data over WebSocket. A stream pushes changes as they happen over one connection, which is fresher and lighter than asking a REST endpoint for the same data again and again.",
          "The pattern is to subscribe only to the symbols on screen or in the portfolio, and to unsubscribe as soon as they leave, so the app never pays for data nobody is looking at.",
        ],
      },
      {
        heading: "Keep the UI thread for drawing",
        paragraphs: [
          "Flutter draws on one UI thread. Decoding a large burst of messages there competes with drawing and shows up as jank. The pattern is to decode and aggregate messages in a background isolate and send the UI only the compact, ready to draw result.",
          "Then throttle what reaches the widgets. A price can tick many times between two frames, but only the latest value matters when the frame is drawn. Batching updates per frame, and rebuilding only the widgets whose values changed, keeps charts and lists smooth even when the market is busy.",
        ],
        bullets: [
          "Parse and aggregate off the UI thread",
          "Throttle updates to the screen's pace",
          "Rebuild only what changed",
          "Downsample long chart ranges before drawing",
        ],
      },
      {
        heading: "Recover without lying",
        paragraphs: [
          "Mobile connections drop. A trading screen must never keep showing a price as live after its stream has stopped. The pattern is to reconnect with backoff, resubscribe, fetch a fresh snapshot to fill the gap, and mark data as stale in the UI until it is current again.",
        ],
      },
      {
        heading: "KYC as a gate, not a form",
        paragraphs: [
          "Onboarding with KYC is a process with states rather than a single screen: not started, submitted, under review, verified or needing more information. Modelling it as an explicit state machine lets the app explain exactly where a user is and keeps trading and money movement locked until identity is verified.",
          "Quantiva HQ combines KYC with USD deposits and withdrawals and multi exchange connections, which is why the gate matters: every money flow sits behind a verified identity.",
        ],
      },
    ],
    faqs: [
      { q: "Should a trading app poll REST endpoints or use WebSockets?", a: "For live prices, WebSocket streams. They push changes as they happen over one connection, which is fresher and lighter than polling. REST still suits snapshots, history and account actions." },
      { q: "How do you keep Flutter charts smooth with live data?", a: "Parse messages off the UI thread, throttle updates to the screen's pace, rebuild only the widgets whose values changed, and downsample long ranges before drawing." },
      { q: "Which market data sources does Quantiva HQ use?", a: "Binance.US for crypto and Alpaca for stocks, combined into one portfolio with live charts, AI signals and an action center for executed signals." },
      { q: "How should KYC fit into a fintech app's onboarding?", a: "As a state machine with clear statuses, with trading and money movement locked until identity is verified. Provider choice and compliance requirements are scoped together in discovery." },
    ],
    caseStudy: "quantiva-hq",
    solution: "mobile-hybrid-apps",
    fitBrief:
      "Project brief: we want a fintech or trading app with live market data from (exchanges or brokers), real time charts, (KYC or onboarding needs) and (portfolio, alerts or signals).",
    published: "2026-12-13",
    modified: "2026-12-13",
  },
];

export const noteBySlug = (slug: string) => NOTES.find((n) => n.slug === slug);

export const NOTE_TOPICS: NoteTopic[] = ["AI Agents", "Mobile Architecture", "Fintech & Real Time"];

/** Every visible word of a note, for read time and schema wordCount. */
export function noteWordCount(n: Note): number {
  const text = [
    n.title,
    n.bluf,
    n.grounding,
    ...n.table.rows.flat(),
    ...n.sections.flatMap((s) => [s.heading, ...s.paragraphs, ...(s.bullets ?? [])]),
    ...n.faqs.flatMap((f) => [f.q, f.a]),
  ].join(" ");
  return text.split(/\s+/).filter(Boolean).length;
}

/** Minutes at a technical reading pace of about 200 words a minute. */
export const readMinutes = (n: Note) => Math.max(1, Math.round(noteWordCount(n) / 200));
