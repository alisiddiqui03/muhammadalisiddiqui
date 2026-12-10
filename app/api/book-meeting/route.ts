import { NextResponse } from "next/server";
import { siteConfig, me } from "@/lib/site";
import { calendarUrl, isSlot, slotLabel } from "@/lib/alix/slots";
import { EMAIL_RE } from "@/lib/alix/text";
import type { BookingRequest, Confirmation } from "@/lib/alix/types";
import { clientIp, rateLimited } from "@/lib/server/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* ==========================================================================
   POST /api/book-meeting: a call booked through Alix.

   Uses the same Resend setup as /api/enquiry (RESEND_API_KEY,
   ENQUIRY_FROM_EMAIL, ENQUIRY_TO_EMAIL; CONTACT_EMAIL is accepted as the
   recipient too). Sends Ali the lead and the visitor a receipt.

   Never loses a lead: with no email configured, or if Resend refuses, it
   still answers 200 with deliveryMode "fallback", logs the full lead to the
   server log, and hands the visitor prefilled WhatsApp and email links.
   ========================================================================== */

function esc(v: string) {
  return v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function reference(): string {
  const t = Date.now().toString(36).toUpperCase().slice(-5);
  const r = Math.random().toString(36).toUpperCase().slice(2, 5);
  return `ALX${t}${r}`;
}

async function send(apiKey: string, payload: Record<string, unknown>) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(12_000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

function table(rows: Array<[string, string]>) {
  return `<table style="border-collapse:collapse">${rows
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 16px 6px 0;color:#666;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:6px 0">${esc(v).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("")}</table>`;
}

export async function POST(request: Request) {
  if (rateLimited(`book:${clientIp(request)}`, 5, 10 * 60_000)) {
    return NextResponse.json({ error: "Too many booking attempts. Please try again later." }, { status: 429 });
  }

  let body: Partial<BookingRequest>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = String(body.name ?? "").trim().slice(0, 80);
  const email = String(body.email ?? "").trim().toLowerCase().slice(0, 160);
  const summary = String(body.summary ?? "").trim().slice(0, 1200);
  const slot = body.slot;

  if (name.length < 2) return NextResponse.json({ error: "Name is required." }, { status: 422 });
  if (!EMAIL_RE.test(email) || EMAIL_RE.exec(email)?.[0] !== email) {
    return NextResponse.json({ error: "A valid email address is required." }, { status: 422 });
  }
  if (summary.length < 3) return NextResponse.json({ error: "A short project summary is required." }, { status: 422 });
  if (!isSlot(slot)) return NextResponse.json({ error: "Pick a day and a time window." }, { status: 422 });

  const ref = reference();
  const when = slotLabel(slot);
  const scope = body.scope && typeof body.scope === "object" ? body.scope : null;
  const scopeText = scope
    ? `${scope.projectType} · ${scope.timeline} · ${Array.isArray(scope.stack) ? scope.stack.join(", ") : ""}`
    : "";

  const calendar = calendarUrl(
    slot,
    `Call with ${me.name}`,
    `Booking ${ref}\n\n${summary}\n\nAli will confirm the exact time and send the meeting link by email.`,
  );

  const backupText = `Hi Ali, I booked a call through Alix (ref ${ref}).\nName: ${name}\nEmail: ${email}\nWhen: ${when}\nProject: ${summary}`;
  const backup = {
    whatsapp: siteConfig.social.whatsapp ? `${siteConfig.social.whatsapp}?text=${encodeURIComponent(backupText)}` : "",
    email: `mailto:${siteConfig.email}?subject=${encodeURIComponent(`Call booking ${ref}`)}&body=${encodeURIComponent(backupText)}`,
  };

  const lead = { ref, name, email, summary, slot, when, scope: scopeText };
  const confirmation: Omit<Confirmation, "deliveryMode"> = {
    reference: ref,
    name,
    email,
    summary,
    slotLabel: when,
    calendarUrl: calendar,
    backup,
  };

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.ENQUIRY_FROM_EMAIL;
  const to = process.env.ENQUIRY_TO_EMAIL || process.env.CONTACT_EMAIL;

  if (!apiKey || !from || !to) {
    console.info("[book-meeting] email not configured, lead captured in log:", JSON.stringify(lead));
    return NextResponse.json({ ok: true, deliveryMode: "fallback", ...confirmation });
  }

  try {
    await send(apiKey, {
      from,
      to: [to],
      reply_to: email,
      subject: `New call booked via Alix: ${name} (${ref})`,
      html: `<div style="font-family:ui-sans-serif,system-ui,sans-serif;font-size:14px;color:#111">
        <h2 style="font-size:16px;margin:0 0 14px">Call booked through Alix</h2>
        ${table([
          ["Reference", ref],
          ["Name", name],
          ["Email", email],
          ["Preferred slot", when],
          ["Project", summary],
          ["Scope card", scopeText],
        ])}
        <p style="margin-top:16px"><a href="${esc(calendar)}">Add to Google Calendar</a></p>
      </div>`,
    });
  } catch (err) {
    console.error("[book-meeting] notify failed, lead captured in log:", err, JSON.stringify(lead));
    return NextResponse.json({ ok: true, deliveryMode: "fallback", ...confirmation });
  }

  // The receipt is a courtesy: if it fails, Ali already has the lead.
  try {
    await send(apiKey, {
      from,
      to: [email],
      reply_to: to,
      subject: `Your call with ${me.name} (${ref})`,
      html: `<div style="font-family:ui-sans-serif,system-ui,sans-serif;font-size:14px;color:#111;line-height:1.55">
        <p>Hi ${esc(name.split(" ")[0])},</p>
        <p>Thanks for booking a call through Alix. Ali will confirm the exact time and send a meeting link shortly.</p>
        ${table([
          ["Reference", ref],
          ["Preferred slot", when],
          ["Your brief", summary],
        ])}
        <p style="margin-top:16px"><a href="${esc(calendar)}">Add to Google Calendar</a></p>
        <p style="color:#666">${esc(me.name)} · ${esc(me.role)}</p>
      </div>`,
    });
  } catch (err) {
    console.warn("[book-meeting] visitor receipt failed:", err);
  }

  return NextResponse.json({ ok: true, deliveryMode: "email", ...confirmation });
}
