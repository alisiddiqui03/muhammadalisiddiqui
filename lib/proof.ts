/* ==========================================================================
   OPENABLE PROOF: one source for every verifiable link on the site.

   The archive, the fullscreen viewer, /work/[slug], /solutions/[slug],
   llms.txt and the JSON-LD all read from here, so a repository is wired in
   exactly once.

   Honesty rule: a repository only renders as a link while `public` is true.
   On 2026-12-12 these were checked against github.com:
     public (200): muhammadalisiddiqui, Vendrville-App, MD-Scents-App
     not found (404, private or not created yet): TezTar-Delivery-App,
       TTS-Delivery-Services-App, trippy
   A 404 must never be presented as proof. Flip `public` to true once a repo
   is visible at its URL and every surface picks it up.

   Labels are visible text: no dash characters. URLs (hrefs) may contain them,
   and repository paths are never printed as text.
   ========================================================================== */

export type ProofKind = "live" | "play" | "ios" | "github";

export type ProofLink = { kind: ProofKind; label: string; url: string; project?: string; language?: string };

export type Repo = {
  label: string;
  url: string;
  public: boolean;
  /** What the code is, for llms.txt and JSON-LD names. */
  project: string;
  /** Primary language, when GitHub reports one. */
  language?: string;
};

/** Client owned builds: the links stay, the code and internals do not. */
export const NDA_STATUS = "Client NDA · Walkthrough on Call";
/** Code that exists but is not public: shown, never linked. */
export const PRIVATE_REPO_STATUS = "Private Repo · Walkthrough on Call";

const GH = "https://github.com/alisiddiqui03/";

export const REPOS = {
  alix: [
    { label: "GitHub Source", url: `${GH}muhammadalisiddiqui`, public: true, project: "Alix AI Agent and Portfolio AI Engine", language: "TypeScript" },
  ],
  teztar: [
    { label: "Customer App Repo", url: `${GH}TezTar-Delivery-App`, public: false, project: "TezTar Delivery customer app" },
    { label: "Delivery Services Repo", url: `${GH}TTS-Delivery-Services-App`, public: false, project: "TezTar Delivery services app" },
  ],
  vendrville: [
    { label: "GitHub Source", url: `${GH}Vendrville-App`, public: true, project: "VendrVille marketplace app", language: "Dart" },
  ],
  mdScents: [
    { label: "GitHub Source", url: `${GH}MD-Scents-App`, public: true, project: "MD Scents mobile storefront", language: "Dart" },
  ],
  trippy: [{ label: "GitHub Source", url: `${GH}trippy`, public: false, project: "Trippy travel and booking app" }],
} satisfies Record<string, Repo[]>;

/** Only the repositories anyone can open right now. */
export function openRepos(repos?: readonly Repo[]): ProofLink[] {
  return (repos ?? [])
    .filter((r) => r.public)
    .map((r) => ({ kind: "github" as const, label: r.label, url: r.url, project: r.project, language: r.language }));
}

/** Every public repository on the site, for llms.txt and JSON-LD. */
export function allPublicRepos(): ProofLink[] {
  const seen = new Set<string>();
  return Object.values(REPOS)
    .flatMap((r) => openRepos(r))
    .filter((l) => (seen.has(l.url) ? false : (seen.add(l.url), true)));
}

/** Store and site links in the order a visitor wants them. */
export function storeLinks(links: {
  live?: string;
  playStore?: string;
  appStore?: string;
}): ProofLink[] {
  const out: ProofLink[] = [];
  if (links.live) out.push({ kind: "live", label: "Live Site", url: links.live });
  if (links.playStore) out.push({ kind: "play", label: "Google Play", url: links.playStore });
  if (links.appStore) out.push({ kind: "ios", label: "App Store", url: links.appStore });
  return out;
}

/**
 * The honest status pill, or nothing. NDA wins; otherwise a project whose
 * only code is private says so instead of showing a dead link.
 */
export function proofStatus(opts: { nda?: boolean; repos?: readonly Repo[] }): string | undefined {
  if (opts.nda) return NDA_STATUS;
  const repos = opts.repos ?? [];
  if (repos.length && !repos.some((r) => r.public)) return PRIVATE_REPO_STATUS;
  return undefined;
}
