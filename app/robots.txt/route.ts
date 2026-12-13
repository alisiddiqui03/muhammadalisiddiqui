import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

/* Search and AI answer engines are welcome on every public page; API routes
   are endpoints, not content. Served as a route (not robots.ts) so it can
   also point AI crawlers at /llms.txt in a comment. */
const BOTS = [
  "Googlebot",
  "Bingbot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot",
  "Applebot-Extended",
];

export function GET() {
  const body = [
    `# AI readable index: ${siteUrl}/llms.txt`,
    `# Full reference for AI search: ${siteUrl}/llms-full.txt`,
    `# Engineering notes: ${siteUrl}/notes`,
    "",
    ...BOTS.map((b) => `User-agent: ${b}`),
    "Allow: /",
    "Disallow: /api/",
    "",
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    "",
    `Sitemap: ${siteUrl}/sitemap.xml`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
