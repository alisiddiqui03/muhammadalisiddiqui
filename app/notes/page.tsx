import { NOTES, NOTE_TOPICS, readMinutes } from "@/lib/seo/notes";
import { notesIndexGraph } from "@/lib/seo/schema";
import { pageMeta } from "@/lib/seo/meta";
import { JsonLd } from "@/components/JsonLd";
import { SubpageShell } from "@/components/seo/SubpageShell";
import { Breadcrumbs } from "@/components/seo/DetailBlocks";
import { NotesBrowser } from "@/components/notes/NotesBrowser";

export const metadata = pageMeta({
  title: "Engineering Notes: Architecture Breakdowns from Production Systems | Ali Siddiqui",
  description:
    "Technical teardowns by M Ali Siddiqui from shipped production systems: a deterministic AI sales agent, a three role delivery platform and real time fintech streams in Flutter.",
  path: "/notes",
});

export default function NotesIndex() {
  const cards = NOTES.map((n) => ({ slug: n.slug, title: n.title, dek: n.dek, topic: n.topic, minutes: readMinutes(n), published: n.published }));
  return (
    <SubpageShell>
      <JsonLd data={notesIndexGraph()} />
      <div className="shell-wide pb-[clamp(4rem,10vh,7rem)] pt-[clamp(7rem,14vh,9rem)]">
        <div className="mx-auto max-w-[72rem] space-y-8">
          <Breadcrumbs sep="/" trail={[{ name: "Home", href: "/" }, { name: "Notes" }]} />
          <span className="sticker sticker-accent">Engineering notes</span>
          <h1 className="max-w-[20ch] text-[clamp(2.1rem,5.4vw,4.2rem)] font-medium leading-[1.04] tracking-[-0.045em] text-ink">
            Architecture breakdowns from shipped production systems.
          </h1>
          <p className="max-w-[44rem] text-[1.05rem] leading-relaxed text-muted-ink">
            Each note answers one engineering question directly, compares the options in a table and explains the architecture behind a real build. Facts about client apps stay within what is public; patterns are labelled as patterns.
          </p>
          <NotesBrowser notes={cards} topics={NOTE_TOPICS} />
        </div>
      </div>
    </SubpageShell>
  );
}
