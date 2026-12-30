"use client";

import Image from "next/image";
import { useSignUpModal } from "@/lib/signup-modal-context";

/** Header for every page except the home page, which has its own in HomeHero. */
export function Header(): React.ReactElement {
  const { open } = useSignUpModal();

  return (
    <header
      className="relative z-50 flex items-center justify-between px-4 py-2"
      style={{
        backgroundColor: "rgba(245, 245, 244, 0.7)",
        borderBottom: "0.75px solid #EBE8E6",
      }}
    >
      {/* Logo - uses <a> instead of Link to trigger full page reload */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="shrink-0">
        <Image
          src="/RA-logo.png"
          alt="Rules Atlas"
          height={48}
          width={144}
          className="h-12 w-auto"
          priority
          unoptimized
        />
      </a>

      {/* Action */}
      <button
        type="button"
        onClick={open}
        className="h-10 cursor-pointer rounded-full bg-primary px-4 font-semibold text-white outline-offset-3 outline-brass-300 transition-colors duration-150 hover:bg-brass-450 focus-visible:outline-3 motion-reduce:transition-none"
      >
        Sign Up
      </button>
    </header>
  );
}
