/* ==========================================================================
   Alix chat: the shapes shared by the drawer (client), /api/alix and
   /api/book-meeting (server). Plain data only, so they cross the wire as is.
   ========================================================================== */

export type ChatRole = "user" | "assistant";

export type TimeWindow = "morning" | "afternoon" | "evening";

export type Slot = {
  /** Calendar day in Italy, YYYY-MM-DD. */
  day: string;
  window: TimeWindow;
};

export type DayOption = { day: string; label: string };
export type WindowOption = { window: TimeWindow; label: string; detail: string };

export type ScopeCard = {
  projectType: string;
  stack: string[];
  /** Ballpark, e.g. "3 to 5 weeks". */
  timeline: string;
  deliverables: string[];
  /** One of his real projects in the same space, when there is one. */
  similar?: { name: string; slug: string };
  /** The visitor's own description, carried into the booking. */
  brief: string;
};

export type BookingStep = "name" | "email" | "summary" | "slot";

export type BookingDraft = {
  name?: string;
  email?: string;
  summary?: string;
  slot?: Partial<Slot>;
};

/** Conversation memory the client keeps and sends back with every turn. */
export type ChatState = {
  booking: { step: BookingStep; draft: BookingDraft } | null;
  /** True right after "Estimate my project": the next message is the brief. */
  awaitingBrief: boolean;
  lastScope: ScopeCard | null;
  /** Set by a Fit / Brief Check: becomes the booking summary if no scope card exists. */
  fitBrief?: string | null;
  /** The last reply offered a discovery call: a plain "yes" starts booking. */
  offeredCall?: boolean;
};

export const EMPTY_STATE: ChatState = { booking: null, awaitingBrief: false, lastScope: null };

export type ChatAction = { label: string; target: string };

export type Confirmation = {
  reference: string;
  name: string;
  email: string;
  summary: string;
  slotLabel: string;
  calendarUrl: string;
  deliveryMode: "email" | "fallback";
  backup: { whatsapp: string; email: string };
};

export type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
  scope?: ScopeCard;
  slotPicker?: { days: DayOption[]; windows: WindowOption[]; picked?: Partial<Slot> };
  actions?: ChatAction[];
  confirmation?: Confirmation;
};

/** POST /api/alix */
export type AlixRequest = {
  /** "fit_check" runs the JD & brief analyzer on `brief` instead of a chat turn. */
  mode?: "chat" | "fit_check";
  brief?: string;
  message: string;
  /** Set when the visitor tapped a slot pill rather than typing. */
  slot?: Partial<Slot>;
  /** Set by "Lock this scope": jump straight into booking with it. */
  intent?: "book" | "estimate" | "best-work";
  history: Array<{ role: ChatRole; text: string }>;
  state: ChatState;
};

export type AlixResponse = {
  reply: string;
  state: ChatState;
  scope?: ScopeCard;
  slotPicker?: ChatMessage["slotPicker"];
  actions?: ChatAction[];
  /** Every booking field is collected: the client posts it to /api/book-meeting. */
  bookingReady?: Required<Omit<BookingDraft, "slot">> & { slot: Slot };
  source: "llm" | "rules";
};

/** POST /api/book-meeting */
export type BookingRequest = {
  name: string;
  email: string;
  summary: string;
  slot: Slot;
  scope?: ScopeCard | null;
};
