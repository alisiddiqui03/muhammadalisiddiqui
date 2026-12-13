import { indexNowKey } from "@/lib/seo/indexnow";

/* Serves the IndexNow key (INDEXNOW_KEY, or the default) so search engines
   can verify submissions. Passed as `keyLocation` by /api/indexnow. */
export function GET() {
  return new Response(indexNowKey(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
