"use client";

import { Pause, Play } from "lucide-react";
import { useRef, useState } from "react";
import { useVideoAllowed } from "@/features/home/use-video-allowed";
import { cn } from "@/lib/utils";

/* The looping crowd video behind the hero overlay (Q-039). It stays invisible until it really plays,
   so the photo below is the poster, the LCP element and the fallback when autoplay is blocked. The
   pause button appears only once something moves (WCAG 2.2.2) and comes last in the hero's tab order. */
export function HeroVideo() {
  const allowed = useVideoAllowed();
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);

  if (!allowed) return null;

  function toggle() {
    if (!video.current) return;
    if (playing) video.current.pause();
    else void video.current.play();
  }

  return (
    <>
      <video
        ref={video}
        autoPlay
        muted
        loop
        playsInline
        aria-hidden="true"
        onPlaying={() => {
          setStarted(true);
          setPlaying(true);
        }}
        onPause={() => {
          setPlaying(false);
        }}
        className={cn("absolute inset-0 -z-20 size-full object-cover", !started && "opacity-0")}
      >
        <source src="/home/hero-loop.webm" type="video/webm" />
        <source src="/home/hero-loop.mp4" type="video/mp4" />
      </video>
      {started && (
        <button
          type="button"
          onClick={toggle}
          className="absolute right-6 bottom-6 inline-flex size-11 items-center justify-center rounded-control border border-amber bg-primary text-white outline-none hover:bg-amber hover:text-primary focus-visible:ring-3 focus-visible:ring-amber"
        >
          {playing ? (
            <Pause aria-hidden="true" className="size-5" />
          ) : (
            <Play aria-hidden="true" className="size-5" />
          )}
          <span className="sr-only">{playing ? "Pause background video" : "Play background video"}</span>
        </button>
      )}
    </>
  );
}
