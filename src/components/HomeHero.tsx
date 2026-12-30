"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { HomeSearch } from "@/components/HomeSearch";
import { useHideOnScroll } from "@/components/useHideOnScroll";
import { useSignUpModal } from "@/lib/signup-modal-context";
import type { HomeGame } from "@/types";

type HomeHeroProps = {
  games: HomeGame[];
};

/** Seconds of footage, at the end of the video, over which it eases to a stop. */
const SLOWDOWN_SECONDS = 2.5;
/** Slower than this looks like a stutter (browsers reject rates near zero). */
const MIN_PLAYBACK_RATE = 0.15;
const FOCUS = "outline-offset-3 outline-brass-300 focus-visible:outline-3";

/** Crater position in the last video frame (1968×1052), as fractions of it. */
const CRATER = { x: 0.854, y: 0.273, width: 1968, height: 1052 };

/** Scrolling this far past the crater fades the glow out completely. */
const LAVA_FADE_PX = 200;

/**
 * Keeps the glow on the Sign Up button facing the volcano. The button stays put
 * while the crater scrolls up past it, so the light moves from below to above
 * and then fades out.
 */
function useLavaLight(): {
  heroRef: React.RefObject<HTMLElement | null>;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
} {
  const heroRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let frame = 0;
    const aim = (): void => {
      const hero = heroRef.current;
      const button = buttonRef.current;
      if (!hero || !button) return;

      // Same maths as the video's object-cover and object-[60%_40%]
      const area = hero.getBoundingClientRect();
      const scale = Math.max(
        area.width / CRATER.width,
        area.height / CRATER.height
      );
      const width = CRATER.width * scale;
      const height = CRATER.height * scale;
      const craterX = area.left + (area.width - width) * 0.6 + CRATER.x * width;
      const craterY = area.top + (area.height - height) * 0.4 + CRATER.y * height;

      const box = button.getBoundingClientRect();
      const dx = craterX - (box.left + box.width / 2);
      // Layout position, so the header sliding away does not move the light
      const header = button.offsetParent as HTMLElement | null;
      const centerY =
        (header?.offsetTop ?? 0) + button.offsetTop + button.offsetHeight / 2;
      const rise = craterY - centerY;
      // Full until the crater is level with the button, then fading
      const strength = Math.min(1, Math.max(0, 1 + rise / LAVA_FADE_PX));
      button.style.setProperty("--lava-strength", strength.toFixed(3));
      // Stop turning at upper left
      const dy = Math.max(rise, -120);
      const length = Math.hypot(dx, dy) || 1;
      const x = dx / length;
      const y = dy / length;
      button.style.setProperty("--lava-x", x.toFixed(3));
      button.style.setProperty("--lava-y", y.toFixed(3));
      // CSS gradient angle that starts on the side facing the light
      button.style.setProperty("--lava-angle", `${Math.atan2(-x, y)}rad`);
    };
    const schedule = (): void => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(aim);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return { heroRef, buttonRef };
}

/** Home page header and video hero. */
export function HomeHero({ games }: HomeHeroProps): React.ReactElement {
  const { open } = useSignUpModal();
  const videoRef = useRef<HTMLVideoElement>(null);
  const { heroRef, buttonRef } = useLavaLight();
  const headerRef = useRef<HTMLElement>(null);
  const navHidden = useHideOnScroll(headerRef);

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
      {/* Two glass pills that float over the hero and slide away on the way down */}
      <header
        ref={headerRef}
        data-hidden={navHidden}
        className="floating-nav pointer-events-none fixed inset-x-0 top-3 z-40 min-[901px]:top-4"
      >
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-3 min-[901px]:px-8">
          <Link
            href="/"
            className={`pointer-events-auto flex h-14 items-center rounded-full border border-white/60 bg-[linear-gradient(180deg,rgba(255,255,255,0.74),rgba(247,244,238,0.55))] pr-5 pl-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-1px_1px_rgba(255,255,255,0.5),0_10px_30px_rgba(42,28,7,0.2)] backdrop-blur-xl backdrop-saturate-200 ${FOCUS}`}
          >
            <Image
              src="/RA-logo.png"
              alt="Rules Atlas home"
              width={132}
              height={44}
              className="h-10 w-auto"
              priority
              unoptimized
            />
          </Link>
          <button
            ref={buttonRef}
            type="button"
            onClick={open}
            className={`lava-glow pointer-events-auto h-14 cursor-pointer rounded-full border border-white/25 bg-[#2A1C07]/55 px-6 font-semibold text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_10px_30px_rgba(42,28,7,0.25)] backdrop-blur-xl backdrop-saturate-200 transition-colors duration-150 hover:bg-[#2A1C07]/75 motion-reduce:transition-none ${FOCUS}`}
          >
            Sign Up
          </button>
        </div>
      </header>

      <section ref={heroRef} className="relative min-[901px]:h-[604px]">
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
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#4A3413_0,#4A3413_424px,rgba(74,52,19,0)_584px)] opacity-30 min-[901px]:bg-[linear-gradient(90deg,#4A3413_calc(max(0px,50%_-_600px)_+_240px),rgba(74,52,19,0.75)_calc(max(0px,50%_-_600px)_+_330px),rgba(74,52,19,0)_calc(max(0px,50%_-_600px)_+_460px))]" />
        </div>

        <div className="relative mx-auto flex h-full max-w-[1200px] flex-col justify-center px-5 pt-28 pb-12 min-[901px]:px-8 min-[901px]:pt-16 min-[901px]:pb-0">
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
