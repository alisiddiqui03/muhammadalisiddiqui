import { siteUrl } from "@/lib/site";
import { canonicalUrls, indexNowKey } from "@/lib/seo/indexnow";
import { clientIp, rateLimited } from "@/lib/server/rateLimit";

/*
 * POST /api/indexnow submits every canonical URL to IndexNow.
 *
 * The IndexNow key itself is public (search engines read it), so it cannot
 * guard this route. Submissions need a separate secret:
 *   Authorization: Bearer <INDEXNOW_SUBMIT_TOKEN>
 * With no token configured the route is disabled. Add ?dryRun=1 to see the
 * payload without sending it.
 *
 * Example after a deploy:
 *   curl -X POST https://your.domain/api/indexnow -H "Authorization: Bearer $INDEXNOW_SUBMIT_TOKEN"
 */
export const dynamic = "force-dynamic";

const ENDPOINT = "https://api.indexnow.org/indexnow";

export async function POST(request: Request) {
  const token = process.env.INDEXNOW_SUBMIT_TOKEN?.trim();
  if (!token) {
    return Response.json({ ok: false, error: "IndexNow submission is disabled: set INDEXNOW_SUBMIT_TOKEN." }, { status: 503 });
  }
  if (rateLimited(`indexnow:${clientIp(request)}`, 5, 60 * 60 * 1000)) {
    return Response.json({ ok: false, error: "Too many submissions, try again later." }, { status: 429 });
  }
  if (request.headers.get("authorization") !== `Bearer ${token}`) {
    return Response.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }

  const host = new URL(siteUrl).host;
  if (/^(localhost|127\.|0\.0\.0\.0)/.test(host)) {
    return Response.json({ ok: false, error: `Refusing to submit a local host (${host}).` }, { status: 400 });
  }

  const payload = {
    host,
    key: indexNowKey(),
    keyLocation: `${siteUrl}/indexnow-key.txt`,
    urlList: canonicalUrls(),
  };

  if (new URL(request.url).searchParams.get("dryRun")) {
    return Response.json({ ok: true, dryRun: true, endpoint: ENDPOINT, payload });
  }

  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });
    /* 200 and 202 both mean accepted; 403 means the key file did not match. */
    return Response.json(
      { ok: res.ok, status: res.status, submitted: payload.urlList.length, host },
      { status: res.ok ? 200 : 502 },
    );
  } catch (err) {
    return Response.json({ ok: false, error: `IndexNow request failed: ${(err as Error).message}` }, { status: 502 });
  }
}
