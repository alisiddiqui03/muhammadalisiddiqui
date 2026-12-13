"use client";

import { useEffect, useRef, useState } from "react";
import { useAiGuideOptional } from "@/context/AiGuideContext";
import { useSafeReducedMotion } from "@/lib/useSafeReducedMotion";
import { cx } from "@/lib/utils";

/**
 * The testimonial video: muted, looping and inline, so browsers let it play
 * on its own. It only mounts once the section is near the viewport (the
 * file is ~9 MB), plays while visible and pauses off screen.
 *
 * Sound is shared with Alix through `mediaAudible` in AiGuideContext:
 * unmuting here silences Alix's voice at once, turning Alix's voice back on
 * mutes this video, and scrolling away mutes it again. Two audio streams
 * never overlap. Reduced motion: no autoplay, the Play pill starts it.
 */
export function ProofVideo({
  src,
  poster,
  label,
  caption,
  className = "aspect-[4/5] rounded-2xl",
}: {
  src: string;
  poster: string;
  label: string;
  /** Small label pinned under the video's own burned in subtitles. */
  caption?: string;
  className?: string;
}) {
  const guide = useAiGuideOptional();
  const [localAudible, setLocalAudible] = useState(false);
  const audible = guide ? guide.mediaAudible : localAudible;
  const setAudible = guide ? guide.setMediaAudible : setLocalAudible;

  const reduce = useSafeReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);
  const visibleRef = useRef(false);
  const audibleRef = useRef(audible);
  const setAudibleRef = useRef(setAudible);
  useEffect(() => {
    audibleRef.current = audible;
    setAudibleRef.current = setAudible;
  }, [audible, setAudible]);

  /* Mount the <video> shortly before it scrolls into view. */
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setNear(true);
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  /* Play while visible, pause (and hand audio back to Alix) when not. */
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || !near) return;
    const io = new IntersectionObserver(
      ([e]) => {
        const v = videoRef.current;
        visibleRef.current = e.isIntersecting;
        if (!v) return;
        if (e.isIntersecting) {
          if (!reduce || audibleRef.current) v.play().catch(() => {});
        } else {
          v.pause();
          if (audibleRef.current) setAudibleRef.current(false);
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near, reduce]);

  /* Keep the element's muted flag in step with the shared state. */
  useEffect(() => {
    const v = videoRef.current;
    if (v) v.muted = !audible;
  }, [audible, near]);

  /* Leaving the page with sound on must not leave Alix silenced. */
  useEffect(
    () => () => {
      if (audibleRef.current) setAudibleRef.current(false);
    },
    [],
  );

  const toggleSound = () => {
    const v = videoRef.current;
    if (!audible) {
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
      setAudible(true);
      if (v) {
        v.muted = false;
        v.play().catch(() => {});
      }
    } else {
      if (v) v.muted = true;
      setAudible(false);
    }
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  const pill =
    "inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 bg-black/45 px-4 text-[0.8rem] font-medium text-white backdrop-blur-md transition-colors hover:border-white/60 hover:bg-black/60";

  return (
    <div ref={wrapRef} className={cx("relative overflow-hidden bg-[#0e0e10]", className)}>
      {/* The poster paints instantly and stays as the fallback frame. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover object-[50%_35%]" />
      {near ? (
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          autoPlay={!reduce}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={label}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="absolute inset-0 h-full w-full object-cover object-[50%_35%]"
        />
      ) : null}

      <div className="absolute right-3 top-3">
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={audible}
          aria-label={audible ? "Mute the video review" : "Unmute the video review"}
          className={pill}
        >
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
            <path d="M3 8v4h3l4 3.5v-11L6 8H3Z" fill="currentColor" />
            {audible ? (
              <path d="M13 7.5a3.5 3.5 0 0 1 0 5M15 5a7 7 0 0 1 0 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            ) : (
              <path d="m13 8 4 4m0-4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            )}
          </svg>
          {audible ? "Mute" : "Unmute"}
        </button>
      </div>

      {caption ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-2.5 pt-6">
          <p className="t-meta flex items-center gap-1.5 text-[0.6rem] tracking-[0.12em] text-white/85">
            <span aria-hidden="true" className={cx("h-1.5 w-1.5 rounded-full", playing ? "bg-red-500" : "bg-white/50")} />
            {caption}
          </p>
        </div>
      ) : null}

      <div className="absolute left-3 top-3">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? "Pause the video review" : "Play the video review"}
          className={cx(pill, "px-3.5")}
        >
          {playing ? (
            <svg viewBox="0 0 20 20" aria-hidden="true" className="h-3.5 w-3.5" fill="currentColor">
              <rect x="5" y="4" width="3.5" height="12" rx="1" />
              <rect x="11.5" y="4" width="3.5" height="12" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 20 20" aria-hidden="true" className="h-3.5 w-3.5" fill="currentColor">
              <path d="M6 4.5v11l9.5-5.5L6 4.5Z" />
            </svg>
          )}
          {playing ? "Pause" : "Play"}
        </button>
      </div>
    </div>
  );
}
