"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { HomeSearch } from "@/components/HomeSearch";
import { useSignUpModal } from "@/lib/signup-modal-context";
import type { HomeGame } from "@/types";

type HomeHeroProps = {
  games: HomeGame[];
};

/** Seconds of footage, at the end of the video, over which it eases to a stop. */
const SLOWDOWN_SECONDS = 2.5;
/** Slower than this looks like a stutter (browsers reject rates near zero). */
const MIN_PLAYBACK_RATE = 0.15;

/** Home page header and video hero. */
export function HomeHero({ games }: HomeHeroProps): React.ReactElement {
  const { open } = useSignUpModal();
  const videoRef = useRef<HTMLVideoElement>(null);

  // Started here rather than with autoPlay so reduced motion keeps the still poster
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    // Square root of the time left gives a steady deceleration
    const slowDown = (): void => {
      const left = video.duration - video.currentTime;
      if (left < SLOWDOWN_SECONDS) {
        video.playbackRate = Math.max(
          MIN_PLAYBACK_RATE,
          Math.sqrt(Math.max(left, 0) / SLOWDOWN_SECONDS)
        );
      }
      if (!video.ended) frame = requestAnimationFrame(slowDown);
    };

    // The browser may block playback, which leaves the poster showing
    video.play().then(slowDown, () => {});
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <header className="border-b border-stone-200 bg-beige-100">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-3 px-5 min-[901px]:px-8">
          <Link
            href="/"
            className="mr-auto rounded-md outline-offset-3 outline-brass-300 focus-visible:outline-3"
          >
            <Image
              src="/RA-logo.png"
              alt="Rules Atlas home"
              width={132}
              height={44}
              className="h-11 w-auto"
              priority
              unoptimized
            />
          </Link>
          <button
            type="button"
            onClick={open}
            className="h-10 cursor-pointer rounded-[10px] border border-stone-300 bg-white px-4 font-semibold outline-offset-3 outline-brass-300 transition-colors duration-150 hover:bg-[#EFE9DF] focus-visible:outline-3 motion-reduce:transition-none"
          >
            Sign up
          </button>
        </div>
      </header>

      <section className="relative min-[901px]:h-[540px]">
        <div className="absolute inset-0 overflow-hidden">
          <video
            ref={videoRef}
            src="/World_BG.mp4"
            poster="/World_BG.webp"
            muted
            playsInline
            preload="none"
            aria-hidden="true"
            className="size-full object-cover object-[60%_40%]"
          />
          {/* Scrim keeps the headline readable over the map */}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#4A3413_0,#4A3413_360px,rgba(74,52,19,0)_520px)] opacity-30 min-[901px]:bg-[linear-gradient(90deg,#4A3413_calc(max(0px,50%_-_600px)_+_240px),rgba(74,52,19,0.75)_calc(max(0px,50%_-_600px)_+_330px),rgba(74,52,19,0)_calc(max(0px,50%_-_600px)_+_460px))]" />
        </div>

        <div className="relative mx-auto flex h-full max-w-[1200px] flex-col justify-center px-5 py-12 min-[901px]:px-8 min-[901px]:py-0">
          <div className="min-[901px]:max-w-[500px]">
            <h1 className="font-heading text-[42px] leading-[1.05] font-medium tracking-[-0.02em] text-balance min-[901px]:text-[60px] text-white [text-shadow:0_0_8px_#2A1C07,0_0_18px_#2A1C07,0_0_36px_#2A1C07,0_0_60px_#2A1C07]">
              Find the&nbsp;rule in&nbsp;seconds
            </h1>
            <p className="mt-5 max-w-[420px] text-[19px] leading-7 text-balance text-white [text-shadow:0_0_6px_#2A1C07,0_0_14px_#2A1C07,0_0_28px_#2A1C07]">
              Clear up board game rules with answers you can trust
            </p>
            <HomeSearch games={games} />
          </div>
        </div>
      </section>
    </>
  );
}
