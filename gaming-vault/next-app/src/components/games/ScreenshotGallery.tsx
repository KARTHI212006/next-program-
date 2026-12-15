"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";

interface ScreenshotGalleryProps {
  title: string;
  screenshots: string[];
}

export function ScreenshotGallery({
  title,
  screenshots,
}: ScreenshotGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  const total = screenshots.length;

  const handlePrev = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const handleNext = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      }
    },
    [handlePrev, handleNext]
  );

  const markFailed = useCallback((url: string) => {
    setFailedUrls((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  }, []);

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-vault-border bg-vault-surface px-6 py-12 text-center">
        <ImageOff className="mb-3 h-8 w-8 text-slate-500" aria-hidden="true" />
        <p className="text-sm font-medium text-vault-text">
          No screenshots available
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Verified gameplay screenshots have not been provided for this title.
        </p>
      </div>
    );
  }

  const safeIndex = Math.min(activeIndex, total - 1);
  const activeUrl = screenshots[safeIndex];
  const isActiveFailed = Boolean(failedUrls[activeUrl]);

  return (
    <div
      className="space-y-3 outline-none focus-visible:ring-2 focus-visible:ring-electric-blue rounded-xl"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      role="region"
      aria-label={`${title} screenshots`}
    >
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-vault-border bg-vault-surface">
        {isActiveFailed ? (
          <div className="flex h-full w-full flex-col items-center justify-center bg-vault-elevated px-4 text-center">
            <ImageOff
              className="mb-2 h-8 w-8 text-slate-500"
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-slate-300">
              Screenshot unavailable
            </p>
          </div>
        ) : (
          <Image
            src={activeUrl}
            alt={`${title} screenshot ${safeIndex + 1} of ${total}`}
            fill
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="object-cover"
            loading="lazy"
            onError={() => markFailed(activeUrl)}
          />
        )}

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous screenshot"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-lg border border-vault-border bg-vault-bg/90 p-2 text-vault-text transition-opacity duration-150 hover:border-electric-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next screenshot"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg border border-vault-border bg-vault-bg/90 p-2 text-vault-text transition-opacity duration-150 hover:border-electric-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}

        <div className="absolute bottom-3 right-3 rounded-md border border-vault-border bg-vault-bg/90 px-2.5 py-1 text-xs font-medium text-vault-text">
          {safeIndex + 1} / {total}
        </div>
      </div>

      {total > 1 && (
        <div
          className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5"
          role="group"
          aria-label="Screenshot thumbnails"
        >
          {screenshots.map((url, idx) => {
            const isSelected = idx === safeIndex;
            const isThumbFailed = Boolean(failedUrls[url]);

            return (
              <button
                key={`${url}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View screenshot ${idx + 1} of ${total}`}
                aria-pressed={isSelected}
                className={`relative aspect-video overflow-hidden rounded-lg border transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue ${
                  isSelected
                    ? "border-electric-blue ring-1 ring-electric-blue"
                    : "border-vault-border opacity-75 hover:opacity-100"
                }`}
              >
                {isThumbFailed ? (
                  <div className="flex h-full w-full items-center justify-center bg-vault-elevated">
                    <ImageOff
                      className="h-4 w-4 text-slate-500"
                      aria-hidden="true"
                    />
                  </div>
                ) : (
                  <Image
                    src={url}
                    alt={`${title} thumbnail ${idx + 1}`}
                    fill
                    sizes="160px"
                    className="object-cover"
                    loading="lazy"
                    onError={() => markFailed(url)}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
