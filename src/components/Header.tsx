"use client";

import Image from "next/image";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useSignUpModal } from "@/lib/signup-modal-context";

type HeaderProps = {
  /** When true, header overlaps content (for homepage). When false, header is inline above content. */
  floating?: boolean;
};

declare global {
  interface Window {
    lottie: {
      loadAnimation: (params: {
        container: HTMLElement;
        renderer: "svg" | "canvas" | "html";
        loop: boolean;
        autoplay: boolean;
        path: string;
      }) => { destroy: () => void; play: () => void };
    };
  }
}

export function Header({ floating = false }: HeaderProps): React.ReactElement {
  const { open } = useSignUpModal();
  const lottieContainerRef = useRef<HTMLDivElement>(null);
  const [lottieReady, setLottieReady] = useState(false);

  // Check if lottie is already loaded (e.g., returning via client-side navigation)
  useEffect(() => {
    if (floating && window.lottie && !lottieReady) {
      setLottieReady(true);
    }
  }, [floating, lottieReady]);

  useEffect(() => {
    if (!floating || !lottieReady || !lottieContainerRef.current) return;

    const anim = window.lottie.loadAnimation({
      container: lottieContainerRef.current,
      renderer: "svg",
      loop: false,
      autoplay: false,
      path: "/RA-Logo.json",
    });

    const timeout = setTimeout(() => {
      anim.play();
    }, 500);

    return () => {
      clearTimeout(timeout);
      anim.destroy();
    };
  }, [floating, lottieReady]);

  return (
    <>
      {floating && (
        <Script
          src="https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js"
          strategy="afterInteractive"
          onLoad={() => setLottieReady(true)}
        />
      )}
      <header
        className={`${
          floating ? "absolute top-0 left-0 right-0 animate-header-fade-in" : "relative"
        } z-50 flex items-center justify-between px-4 py-2`}
        style={{
          backgroundColor: "rgba(245, 245, 244, 0.7)",
          borderBottom: "0.75px solid #EBE8E6",
        }}
      >
        {/* Logo - uses <a> instead of Link to trigger full page reload */}
        <a href="/" className="shrink-0">
          {floating ? (
            <div
              ref={lottieContainerRef}
              className="h-12 w-[119px]"
              aria-label="Rules Atlas"
            />
          ) : (
            <Image
              src="/RA-logo.png"
              alt="Rules Atlas"
              height={48}
              width={144}
              className="h-12 w-auto"
              priority
              unoptimized
            />
          )}
        </a>

        {/* Action */}
        <Button variant="secondary" onClick={open}>
          Sign Up
        </Button>
      </header>
    </>
  );
}
