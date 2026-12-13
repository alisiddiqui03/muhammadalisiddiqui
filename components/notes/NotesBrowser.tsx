"use client";

import { useState } from "react";
import Link from "next/link";
import { cx } from "@/lib/utils";

export type NoteCard = { slug: string; title: string; dek: string; topic: string; minutes: number; published: string };

/**
 * Topic pills and the card grid. Every card is in the server HTML (filtering
 * only hides cards), so crawlers always see all notes.
 */
export function NotesBrowser({ notes, topics }: { notes: NoteCard[]; topics: string[] }) {
  const [topic, setTopic] = useState<string | null>(null);
  const shown = topic ? notes.filter((n) => n.topic === topic) : notes;

  const pill = (active: boolean) =>
    cx(
      "inline-flex min-h-11 items-center rounded-full border px-4 text-[0.88rem] transition-colors",
      active ? "border-ink bg-ink text-paper" : "border-ink/15 bg-frame text-ink hover:border-accent hover:text-accent",
    );

  return (
    <div>
      <div role="group" aria-label="Filter notes by topic" className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={topic === null} onClick={() => setTopic(null)} className={pill(topic === null)}>
          All notes
        </button>
        {topics.map((t) => (
          <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)} className={pill(topic === t)}>
            {t}
          </button>
        ))}
      </div>

      <ul className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {notes.map((n, i) => {
          const visible = shown.includes(n);
          const dark = i === 0;
          return (
            <li key={n.slug} hidden={!visible}>
              <Link
                href={`/notes/${n.slug}`}
                className={cx(
                  "group relative flex h-full flex-col overflow-hidden rounded-3xl border p-6 transition-[border-color,transform] duration-300 motion-safe:hover:-translate-y-0.5 sm:p-7",
                  dark ? "border-white/10 bg-[#0B1120] text-white hover:border-sky-400/50" : "border-[var(--line-paper)] bg-frame text-ink hover:border-accent",
                )}
              >
                {dark ? (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:linear-gradient(rgba(148,163,184,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.12)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(160deg,black,transparent_75%)]"
                  />
                ) : null}
                <span className={cx("t-meta relative flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.66rem]", dark ? "text-sky-300" : "text-accent")}>
                  <span>{n.topic}</span>
                  <span aria-hidden="true" className={dark ? "text-white/30" : "text-ink/25"}>·</span>
                  <span className={dark ? "text-white/60" : "text-muted-ink"}>{n.minutes} min read</span>
                </span>
                <span className="relative mt-4 text-[clamp(1.2rem,1.7vw,1.4rem)] font-medium leading-snug tracking-[-0.02em]">{n.title}</span>
                <span className={cx("relative mt-3 text-[0.94rem] leading-relaxed", dark ? "text-white/70" : "text-muted-ink")}>{n.dek}</span>
                <span className={cx("relative mt-auto flex items-center gap-1.5 pt-6 text-[0.88rem] font-medium", dark ? "group-hover:text-sky-300" : "group-hover:text-accent")}>
                  Read the note
                  <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
