import { NextResponse } from "next/server";
import { respond, routeFor, scopeReply } from "@/lib/alix/engine";
import { complete, llmConfigured, polishFit } from "@/lib/alix/llm";
import { analyzeFit, FIT_MAX } from "@/lib/alix/fitAnalyzer";
import { noDashes, plain } from "@/lib/alix/text";
import { EMPTY_STATE, type AlixRequest, type AlixResponse, type ChatState } from "@/lib/alix/types";
import { clientIp, rateLimited } from "@/lib/server/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* ==========================================================================
   POST /api/alix: one chat turn.

   The rules engine (lib/alix/engine.ts) runs on every turn and owns the
   booking flow and the scope card. A language model, when configured, only
   rewrites free form answers and the scope card's sentence; if it is not
   configured or fails, the rules answer goes out unchanged.
   ========================================================================== */

function sanitizeState(s: unknown): ChatState {
  if (!s || typeof s !== "object") return EMPTY_STATE;
  const st = s as Partial<ChatState>;
  return {
    booking:
      st.booking && typeof st.booking === "object" && ["name", "email", "summary", "slot"].includes(st.booking.step)
        ? { step: st.booking.step, draft: typeof st.booking.draft === "object" && st.booking.draft ? st.booking.draft : {} }
        : null,
    awaitingBrief: Boolean(st.awaitingBrief),
    lastScope: st.lastScope && typeof st.lastScope === "object" ? st.lastScope : null,
    fitBrief: typeof st.fitBrief === "string" ? st.fitBrief.slice(0, 600) : null,
    offeredCall: Boolean(st.offeredCall),
  };
}

export async function POST(request: Request) {
  if (rateLimited(`alix:${clientIp(request)}`, 40, 5 * 60_000)) {
    return NextResponse.json({ error: "Too many messages. Please wait a minute." }, { status: 429 });
  }

  let raw: Partial<AlixRequest>;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  /* Fit / Brief Check: deterministic first, a model may only polish two lines. */
  if (raw.mode === "fit_check") {
    const fit = analyzeFit(typeof raw.brief === "string" ? raw.brief.slice(0, FIT_MAX + 2000) : "");
    if (!fit.ok || !llmConfigured()) return NextResponse.json({ fit, source: "rules" });
    const polished = await polishFit(fit);
    return NextResponse.json({ fit: polished ?? fit, source: polished ? "llm" : "rules" });
  }

  const message = typeof raw.message === "string" ? raw.message.slice(0, 1000) : "";
  const req: AlixRequest = {
    message,
    slot: raw.slot && typeof raw.slot === "object" ? raw.slot : undefined,
    intent: raw.intent === "book" || raw.intent === "estimate" || raw.intent === "best-work" ? raw.intent : undefined,
    history: Array.isArray(raw.history)
      ? raw.history
          .filter((h) => h && (h.role === "user" || h.role === "assistant") && typeof h.text === "string")
          .slice(-10)
          .map((h) => ({ role: h.role, text: h.text.slice(0, 1500) }))
      : [],
    state: sanitizeState(raw.state),
  };
  if (!message.trim() && !req.slot && !req.intent) {
    return NextResponse.json({ error: "Message is empty." }, { status: 422 });
  }

  const rules = respond(req);
  let out: AlixResponse = rules;
  const route = routeFor(req);

  if (llmConfigured() && route === "qa" && !req.intent) {
    const text = await complete([...req.history, { role: "user", text: message }]);
    if (text) out = { ...rules, reply: text, source: "llm" };
  } else if (llmConfigured() && route === "estimate" && rules.scope) {
    const card = rules.scope;
    const text = await complete([
      {
        role: "user",
        text: `A visitor described this project: "${card.brief}". Our estimate card says: type ${card.projectType}; stack ${card.stack.join(", ")}; timeline ${card.timeline}; deliverables ${card.deliverables.join("; ")}${card.similar ? `; similar project Ali built: ${card.similar.name}` : ""}. Write 2 short sentences introducing this ballpark to the visitor, mention the timeline exactly as given, and say Ali confirms final scope and quote on a call. No prices.`,
      },
    ]);
    out = { ...rules, reply: text ?? scopeReply(card), source: text ? "llm" : "rules" };
  }

  return NextResponse.json({ ...out, reply: noDashes(plain(out.reply)) } satisfies AlixResponse);
}
