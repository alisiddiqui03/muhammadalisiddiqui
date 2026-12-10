import type { DayOption, Slot, TimeWindow, WindowOption } from "./types";

/* ==========================================================================
   Meeting slots. Ali is in Italy, so every day and window is defined in
   Europe/Rome time and converted from there (DST handled by Intl). UTC is
   shown beside it as the global reference for visitors anywhere.
   Labels avoid dash characters, per the site's house style.
   ========================================================================== */

const TZ = "Europe/Rome";

export const WINDOWS: Record<TimeWindow, { label: string; start: number; end: number }> = {
  morning: { label: "Morning", start: 10, end: 12 },
  afternoon: { label: "Afternoon", start: 14, end: 17 },
  evening: { label: "Evening", start: 18, end: 20 },
};

/** Today's date in Italy as YYYY-MM-DD. */
function romeToday(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

function addDays(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function weekday(day: string): number {
  return new Date(`${day}T12:00:00Z`).getUTCDay();
}

export function dayLabel(day: string, today?: string): string {
  if (today && day === addDays(today, 1)) {
    return `Tomorrow, ${new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}`;
  }
  return new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

/** The next four business days in Italy, starting tomorrow. */
export function dayOptions(now = new Date()): DayOption[] {
  const today = romeToday(now);
  const out: DayOption[] = [];
  for (let i = 1; out.length < 4 && i < 10; i++) {
    const d = addDays(today, i);
    const wd = weekday(d);
    if (wd === 0 || wd === 6) continue;
    out.push({ day: d, label: dayLabel(d, today) });
  }
  return out;
}

/** UTC instant for a wall clock hour in Rome on a given day. */
export function romeToUtc(day: string, hour: number): Date {
  const [y, m, d] = day.split("-").map(Number);
  let guess = new Date(Date.UTC(y, m - 1, d, hour - 1));
  for (let i = 0; i < 3; i++) {
    const h = Number(
      new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", hourCycle: "h23" }).format(guess),
    );
    if (h === hour) break;
    guess = new Date(guess.getTime() + (hour - h) * 3600_000);
  }
  return guess;
}

function clock(date: Date, tz: string): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date);
}

/** Italy's zone name on that date: "CET" in winter, "CEST" in summer. */
function romeZone(date: Date): string {
  const part = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, timeZoneName: "short" })
    .formatToParts(date)
    .find((p) => p.type === "timeZoneName")?.value;
  return part === "CEST" || part === "GMT+2" ? "CEST" : "CET";
}

/** "14:00 to 17:00 CET · 13:00 to 16:00 UTC" for a window on a day. */
export function windowDetail(day: string, w: TimeWindow): string {
  const { start, end } = WINDOWS[w];
  const a = romeToUtc(day, start);
  const b = romeToUtc(day, end);
  return `${clock(a, TZ)} to ${clock(b, TZ)} ${romeZone(a)} · ${clock(a, "UTC")} to ${clock(b, "UTC")} UTC`;
}

export function windowOptions(day?: string): WindowOption[] {
  const ref = day ?? dayOptions()[0].day;
  return (Object.keys(WINDOWS) as TimeWindow[]).map((w) => ({
    window: w,
    label: WINDOWS[w].label,
    detail: windowDetail(ref, w),
  }));
}

export function slotLabel(slot: Slot): string {
  return `${dayLabel(slot.day)}, ${WINDOWS[slot.window].label} (${windowDetail(slot.day, slot.window)})`;
}

/** Google Calendar "add event" link for a slot (one hour at the window's start). */
export function calendarUrl(slot: Slot, title: string, details: string): string {
  const start = romeToUtc(slot.day, WINDOWS[slot.window].start);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${fmt(start)}/${fmt(end)}`,
    details,
    ctz: TZ,
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

/** Pull a day and/or window out of free text ("tomorrow afternoon", "fri morning"). */
export function parseSlot(text: string, now = new Date()): Partial<Slot> {
  const t = text.toLowerCase();
  const out: Partial<Slot> = {};
  if (/\bmorning\b|\bam\b/.test(t)) out.window = "morning";
  else if (/\bafternoon\b|\blunch\b/.test(t)) out.window = "afternoon";
  else if (/\bevening\b|\bnight\b|\bpm\b/.test(t)) out.window = "evening";

  const options = dayOptions(now);
  const today = romeToday(now);
  if (/\btomorrow\b/.test(t)) {
    out.day = addDays(today, 1);
  } else {
    const idx = WEEKDAYS.findIndex((w) => new RegExp(`\\b${w.slice(0, 3)}(${w.slice(3)})?\\b`).test(t));
    if (idx >= 0) {
      for (let i = 1; i <= 7; i++) {
        const d = addDays(today, i);
        if (weekday(d) === idx) {
          out.day = d;
          break;
        }
      }
    } else {
      const iso = t.match(/\b(\d{4}-\d{2}-\d{2})\b/);
      if (iso && options.some((o) => o.day === iso[1])) out.day = iso[1];
    }
  }
  return out;
}

export function isSlot(s: Partial<Slot> | undefined): s is Slot {
  return Boolean(s && s.day && s.window && /^\d{4}-\d{2}-\d{2}$/.test(s.day) && s.window in WINDOWS);
}
