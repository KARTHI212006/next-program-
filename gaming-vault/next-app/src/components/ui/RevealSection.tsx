"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface RevealSectionProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  as?: "section" | "div";
  id?: string;
  "aria-label"?: string;
}

/**
 * Lightweight IntersectionObserver reveal wrapper.
 * Animates only GPU-composited `opacity` and `transform` (translateY),
 * disconnects after first reveal, and bypasses motion when
 * `prefers-reduced-motion: reduce` is active.
 */
export function RevealSection({
  children,
  className = "",
  delayMs = 0,
  as = "section",
  id,
  "aria-label": ariaLabel,
}: RevealSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isSettled, setIsSettled] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches || typeof IntersectionObserver === "undefined") {
      setReducedMotion(true);
      setIsVisible(true);
      setIsSettled(true);
      return;
    }

    const node = ref.current;
    if (!node) {
      setIsVisible(true);
      setIsSettled(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.06,
        rootMargin: "0px 0px -24px 0px",
      },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, []);

  const Tag = as;
  const clampedDelay = reducedMotion ? 0 : Math.min(Math.max(delayMs, 0), 180);

  useEffect(() => {
    if (!isVisible || reducedMotion || isSettled) return;
    const timer = window.setTimeout(() => {
      setIsSettled(true);
    }, 320 + clampedDelay);
    return () => window.clearTimeout(timer);
  }, [isVisible, reducedMotion, isSettled, clampedDelay]);

  return (
    <Tag
      ref={ref}
      id={id}
      aria-label={ariaLabel}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && isVisible) {
          setIsSettled(true);
        }
      }}
      style={
        clampedDelay > 0 && !reducedMotion
          ? { transitionDelay: `${clampedDelay}ms` }
          : undefined
      }
      className={[
        "motion-reduce:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-none",
        reducedMotion
          ? "opacity-100 translate-y-0"
          : "transition-[opacity,transform] duration-300 ease-out",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3",
        reducedMotion || isSettled
          ? "will-change-auto"
          : "will-change-[opacity,transform]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </Tag>
  );
}
