"use client";

import { useState } from "react";
import { useEffect } from "react";
import { RedesignSpec, type RedesignSpecData } from "@/components/RedesignSpec";

export type RedesignResult = {
  spec?: RedesignSpecData;
  explanation?: string;
};

type ScoreCardProps = {
  category: string;
  score: number;
  feedback: string;
  index?: number;
  isActive?: boolean;
  shouldFlash?: boolean;
  redesign?: RedesignResult;
  isGenerating?: boolean;
  onGenerateFix: () => void;
  onHoverStart?: (category: string) => void;
  onHoverEnd?: () => void;
};

function getScoreColor(score: number) {
  if (score < 6) {
    return "text-critical";
  }

  if (score >= 8) {
    return "text-accent";
  }

  return "text-ink";
}

function getPreviewText(text: string) {
  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [text];
  const preview = sentences.slice(0, 4).join(" ").trim();

  return {
    preview,
    hasMore: sentences.length > 4
  };
}

function useCountUp(value: number) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let frame = 0;
    let startTime: number | null = null;
    const duration = 800;

    function tick(timestamp: number) {
      if (startTime === null) {
        startTime = timestamp;
      }

      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(value * eased);

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    }

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [value]);

  return displayValue;
}

function getRowId(category: string) {
  return `score-row-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

export function ScoreCard({
  category,
  score,
  feedback,
  index = 0,
  isActive = false,
  shouldFlash = false,
  redesign,
  isGenerating = false,
  onGenerateFix,
  onHoverStart,
  onHoverEnd
}: ScoreCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const normalizedScore = Math.max(0, Math.min(10, score));
  const countedScore = useCountUp(normalizedScore);
  const categoryNumber = String(index + 1).padStart(2, "0");
  const { preview, hasMore } = getPreviewText(feedback);
  const visibleFeedback = isExpanded || !hasMore ? feedback : preview;
  const scoreColor = getScoreColor(normalizedScore);

  return (
    <article
      id={getRowId(category)}
      onMouseEnter={() => onHoverStart?.(category)}
      onMouseLeave={onHoverEnd}
      onFocus={() => onHoverStart?.(category)}
      onBlur={onHoverEnd}
      tabIndex={0}
      className={`result-row border-b border-border px-8 py-6 outline-none transition-colors hover:bg-light ${
        isActive ? "bg-light" : ""
      } ${shouldFlash ? "row-flash" : ""}`}
      style={{ animationDelay: shouldFlash ? "0ms" : `${index * 60}ms` }}
    >
      <div className="flex items-baseline justify-between gap-4">
        <div className="flex min-w-0 items-baseline gap-2">
          <p className="shrink-0 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
            {categoryNumber} ·
          </p>
          <h3 className="truncate font-mono text-[14px] font-medium uppercase tracking-[0.04em] text-ink">
            {category}
          </h3>
        </div>
        <div className="flex shrink-0 items-baseline gap-5">
          <button
            type="button"
            onClick={onGenerateFix}
            disabled={isGenerating}
            className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-accent disabled:text-muted"
          >
            {isGenerating ? (
              <>
                Generating <span className="loading-dot animate-dotStep">·</span>
                <span className="loading-dot animate-dotStep">·</span>
                <span className="loading-dot animate-dotStep">·</span>
              </>
            ) : (
              "Generate Fix →"
            )}
          </button>
          <div className="flex items-end gap-1.5">
            <span
              className={`font-condensed text-[36px] font-bold leading-none tabular-nums ${scoreColor}`}
            >
              {countedScore.toFixed(1)}
            </span>
            <span className="pb-1 font-mono text-[13px] uppercase tracking-[0.08em] text-muted">
              /10
            </span>
          </div>
        </div>
      </div>

      <div className="mt-2.5">
        <p className="font-body text-[14px] font-normal leading-[1.65] text-muted">
          {visibleFeedback}
        </p>
        {hasMore ? (
          <button
            type="button"
            onClick={() => setIsExpanded((current) => !current)}
            className="mt-3 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-accent"
          >
            {isExpanded ? "Read less ↑" : "Read more ↓"}
          </button>
        ) : null}
      </div>

      {redesign?.spec ? <RedesignSpec spec={redesign.spec} /> : null}
    </article>
  );
}
