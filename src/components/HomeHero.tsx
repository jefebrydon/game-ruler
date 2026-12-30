"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { AnswerPreview } from "@/components/AnswerPreview";
import { HomeSearch } from "@/components/HomeSearch";
import { useSignUpModal } from "@/lib/signup-modal-context";
import type { HomeGame } from "@/types";

type HomeHeroProps = {
  games: HomeGame[];
};

const HEADER_BUTTON =
  "h-10 cursor-pointer rounded-[10px] border border-stone-300 bg-white font-semibold outline-offset-3 outline-brass-300 transition-colors duration-150 hover:bg-[#EFE9DF] focus-visible:outline-3 motion-reduce:transition-none";

/** Header and hero. They share state because the header pauses the hero video. */
export function HomeHero({ games }: HomeHeroProps): React.ReactElement {
  const { open } = useSignUpModal();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  // Started here rather than with autoPlay so reduced motion keeps the still poster
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const start = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? Promise.reject()
      : video.play();
    start.catch(() => setIsPlaying(!video.paused));
  }, []);

  const toggleVideo = (): void => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => setIsPlaying(false));
    } else {
      video.pause();
    }
  };

  const motionLabel = isPlaying
    ? "Pause background video"
    : "Play background video";
  const MotionIcon = isPlaying ? Pause : Play;
  const ticketToRide = games.find((game) => game.title === "Ticket to Ride");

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
            onClick={toggleVideo}
            aria-label={motionLabel}
            title={motionLabel}
            className={`${HEADER_BUTTON} grid w-10 place-items-center text-brass-400`}
          >
            <MotionIcon
              aria-hidden="true"
              className="size-4 fill-current"
              strokeWidth={1}
            />
          </button>
          <button
            type="button"
            onClick={open}
            className={`${HEADER_BUTTON} px-4`}
          >
            Sign up
          </button>
        </div>
      </header>

      <section className="relative min-[901px]:h-[640px]">
        <div className="absolute inset-0 overflow-hidden">
          <video
            ref={videoRef}
            src="/World_BG.mp4"
            poster="/World_BG.webp"
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="size-full object-cover object-[60%_40%]"
          />
          {/* Scrim keeps the headline readable over the map */}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#F7F4EE_0,#F7F4EE_360px,rgba(247,244,238,0)_520px)] opacity-70 min-[901px]:bg-[linear-gradient(90deg,#F7F4EE_0%,#F7F4EE_34%,rgba(247,244,238,0.86)_44%,rgba(247,244,238,0)_66%)]" />
        </div>

        <div className="relative mx-auto grid h-full max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-10 px-5 min-[901px]:grid-cols-[minmax(0,500px)_minmax(0,1fr)] min-[901px]:gap-20 min-[901px]:px-8">
          <div className="pt-12 min-[901px]:self-center min-[901px]:pt-0 min-[901px]:pb-4">
            <h1 className="font-heading text-[42px] leading-[1.05] font-medium tracking-[-0.02em] text-balance min-[901px]:text-[60px]">
              Find the rule, see&nbsp;the&nbsp;page
            </h1>
            <p className="mt-5 max-w-[420px] text-[19px] leading-7 text-pretty text-[#44403C]">
              Clear up board game rules with answers you can check in the
              rulebook
            </p>
            <HomeSearch games={games} />
          </div>
          <AnswerPreview coverUrl={ticketToRide?.thumbnailUrl ?? null} />
        </div>
      </section>
    </>
  );
}
