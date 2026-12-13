import Image from "next/image";
import Link from "next/link";
import { DF_REVIEW, IG_REACTIONS, OUTREACH_PROFILE, SHIPPED_PROOF } from "@/lib/proofWall";
import { ProofVideo } from "@/components/proof/ProofVideo";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { ArrowUpRight } from "@/components/ui/Arrow";
import { cx } from "@/lib/utils";

/**
 * Proof Wall, scrapbook edition.
 *
 * Left: the DF Detailing client video in a compact taped device frame.
 * Right: eight real Instagram replies to spec designs, shown as crops of
 * Ali's original screenshots (never recreations) and linking to each brand's
 * profile so anyone can check. Bottom: three dark engineering cards for the
 * shipped production apps.
 *
 * All copy and sources live in lib/proofWall.ts. Server rendered; only the
 * video is a client island.
 */
export function ProofWall() {
  return (
    <section id="proof" className="section-y relative scroll-mt-24 overflow-clip bg-paper" aria-labelledby="proof-heading">
      <div className="shell-wide relative">
        {/* ---- header ---- */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-10">
          <div>
            <span className="sticker sticker-lime">Client proof &amp; reactions</span>
            <h2 id="proof-heading" className="t-display mt-7 max-w-[16ch] text-ink">
              Trusted by real founders and brands.
            </h2>
          </div>
          <p className="t-body max-w-[26rem] text-muted-ink md:pb-3">
            A client&rsquo;s video review, unedited Instagram replies from brands Ali designed for, and the apps he shipped.
          </p>
        </div>

        <a
          href={OUTREACH_PROFILE.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-8 flex min-h-14 flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-2xl border border-ink/10 bg-ink px-5 py-3 text-paper transition-colors hover:bg-accent sm:px-6"
        >
          <span className="flex items-center gap-3">
            <SocialIcon name="instagram" className="h-5 w-5" />
            <span className="text-[0.95rem]">
              More design outreach on Instagram <span className="font-medium">{OUTREACH_PROFILE.handle}</span>
            </span>
          </span>
          <span className="flex items-center gap-1.5 text-[0.85rem] text-paper/75 group-hover:text-paper">
            Open profile
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>

        <div className="mt-[clamp(2.5rem,6vh,3.5rem)] grid grid-cols-1 gap-x-8 gap-y-12 lg:grid-cols-12">
          {/* ---- left: the client video, taped to the page ---- */}
          <figure className="lg:col-span-4">
            <div className="relative mx-auto w-full max-w-[290px] -rotate-1 rounded-[2rem] bg-[#0b0d10] p-2.5 shadow-[0_30px_60px_-28px_rgba(10,12,20,0.55),0_0_0_1px_rgba(255,255,255,0.06)_inset]">
              <Image
                src="/collage/paper/black-tape.png"
                alt=""
                width={80}
                height={43}
                className="absolute -top-4 left-1/2 z-10 w-[4.6rem] -translate-x-1/2 rotate-2"
              />
              <ProofVideo
                src={DF_REVIEW.video}
                poster={DF_REVIEW.poster}
                label={`${DF_REVIEW.project} client video review`}
                caption="DF Detailing · Client review"
                className="aspect-[9/16] rounded-[1.5rem]"
              />
            </div>

            <figcaption className="mx-auto mt-6 max-w-[22rem]">
              <p className="note note-accent">real client, real site</p>
              <span className="t-label mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-600/10 px-3 py-1.5 text-[0.58rem] text-emerald-700 proof-verified">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Verified client review
              </span>
              <blockquote className="mt-3 text-[1.02rem] leading-relaxed text-ink">
                <p>&ldquo;{DF_REVIEW.quote}&rdquo;</p>
              </blockquote>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                <span className="text-[0.9rem] text-muted-ink">{DF_REVIEW.attribution}</span>
                <a
                  href={DF_REVIEW.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-ink/20 px-4 text-[0.86rem] font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  Live Site
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            </figcaption>
          </figure>

          {/* ---- right: eight real Instagram replies ---- */}
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="t-label text-[0.62rem] text-ink">Brand reactions on Instagram</h3>
              <p className="text-[0.82rem] text-muted-ink">Real screenshots of replies to spec designs Ali sent. Tap to open the brand.</p>
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4">
              {IG_REACTIONS.map((r, i) => {
                const tilt = i % 2 === 0 ? "motion-safe:-rotate-1" : "motion-safe:rotate-1";
                const body = (
                  <>
                    <span className="relative block overflow-hidden rounded-xl bg-black ring-1 ring-black/10">
                      <Image
                        src={r.image}
                        alt={`Instagram reply from ${r.handle}: “${r.quote}”`}
                        width={720}
                        height={920}
                        sizes="(min-width: 1024px) 15vw, (min-width: 768px) 22vw, 46vw"
                        quality={80}
                        className="h-auto w-full"
                      />
                    </span>
                    <span className="mt-3 block min-w-0 px-0.5">
                      <span className="block truncate text-[0.88rem] font-medium text-ink">{r.handle}</span>
                      <span className="t-meta mt-0.5 block text-[0.62rem] leading-snug text-muted-ink">{r.context}</span>
                      {r.profile ? (
                        <span className="mt-2 inline-flex items-center gap-1 text-[0.74rem] font-medium text-accent">
                          Verify on Instagram <span aria-hidden="true">↗</span>
                        </span>
                      ) : (
                        <span className="mt-2 inline-flex text-[0.74rem] text-muted-ink">Handle not shown in chat</span>
                      )}
                    </span>
                  </>
                );
                const card = cx(
                  "block h-full rounded-2xl border border-[var(--line-paper)] bg-frame p-2.5 pb-3 shadow-[0_14px_30px_-22px_rgba(10,12,20,0.45)]",
                  "transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  tilt,
                );
                return (
                  <li key={r.handle}>
                    {r.profile ? (
                      <a
                        href={r.profile}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${r.handle} on Instagram, ${r.context}. Opens in a new tab.`}
                        className={cx(
                          card,
                          "hover:border-accent/50 hover:shadow-[0_24px_40px_-24px_rgba(49,87,255,0.45)] motion-safe:hover:-translate-y-1 motion-safe:hover:rotate-0",
                        )}
                      >
                        {body}
                      </a>
                    ) : (
                      <div className={card}>{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* ---- bottom: shipped production apps ---- */}
        <div className="mt-[clamp(3rem,7vh,4.5rem)]">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="t-label text-[0.62rem] text-ink">Shipped production apps</h3>
            <p className="text-[0.82rem] text-muted-ink">Client and NDA builds, walked through on a call.</p>
          </div>
          <ul className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {SHIPPED_PROOF.map((s) => (
              <li key={s.name}>
                <Link
                  href={s.href}
                  className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0B1120] p-6 text-white transition-[border-color,transform] duration-300 hover:border-sky-400/50 motion-safe:hover:-translate-y-0.5"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:linear-gradient(rgba(148,163,184,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.12)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(160deg,black,transparent_75%)]"
                  />
                  <span className="relative flex items-center gap-2 text-[0.72rem] text-white/70">
                    <span
                      aria-hidden="true"
                      className={cx(
                        "h-2 w-2 rounded-full",
                        s.live
                          ? "bg-emerald-400 shadow-[0_0_10px_2px_rgba(52,211,153,0.6)]"
                          : "bg-sky-400 shadow-[0_0_10px_2px_rgba(56,189,248,0.5)]",
                      )}
                    />
                    {s.status}
                  </span>
                  <span className="relative mt-4 text-[1.15rem] font-medium leading-snug">{s.name}</span>
                  <span className="t-meta relative mt-1.5 text-[0.66rem] leading-snug text-sky-300">{s.role}</span>
                  <span className="relative mt-3 text-[0.9rem] leading-relaxed text-white/70">{s.detail}</span>
                  <span className="relative mt-auto flex items-center gap-1.5 pt-5 text-[0.85rem] font-medium text-white group-hover:text-sky-300">
                    Read case study
                    <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
