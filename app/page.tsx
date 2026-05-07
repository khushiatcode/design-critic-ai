"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnnotatedImage, type Annotation } from "@/components/AnnotatedImage";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { ScoreCard, type RedesignResult } from "@/components/ScoreCard";
import { UploadZone } from "@/components/UploadZone";

type ProductType = "mobile app" | "web app" | "landing page" | "dashboard";

type ScoreResult = {
  score: number;
  feedback: string;
};

type Analysis = {
  visualHierarchy: ScoreResult;
  interactionDesign: ScoreResult;
  contentCopy: ScoreResult;
  accessibility: ScoreResult;
  overallRecommendation: string;
  annotations?: Annotation[];
};

const productTypes: ProductType[] = ["mobile app", "web app", "landing page", "dashboard"];

type ScoreCategoryKey = "visualHierarchy" | "interactionDesign" | "contentCopy" | "accessibility";

const scoreCards: Array<{ key: ScoreCategoryKey; label: string }> = [
  { key: "visualHierarchy", label: "Visual Hierarchy" },
  { key: "interactionDesign", label: "Interaction Design" },
  { key: "contentCopy", label: "Content & Copy" },
  { key: "accessibility", label: "Accessibility" }
];

function buildMarkdownReport(analysis: Analysis, productType: ProductType) {
  const lines = [
    "# DesignCritic AI Report",
    "",
    `Product type: ${productType}`,
    "",
    ...scoreCards.flatMap(({ key, label }) => [
      `## ${label}`,
      `Score: ${analysis[key].score}/10`,
      "",
      analysis[key].feedback,
      ""
    ]),
    "## Overall Recommendation",
    analysis.overallRecommendation,
    "",
    "## Annotations",
    ...(analysis.annotations ?? []).map(
      (annotation) =>
        `${annotation.id}. ${annotation.category} (${annotation.severity}) at ${annotation.x}%, ${annotation.y}%: ${annotation.short}`
    )
  ];

  return lines.join("\n");
}

function LoadingDots() {
  return (
    <span aria-hidden="true" className="inline-flex gap-1">
      <span className="loading-dot animate-dotStep">·</span>
      <span className="loading-dot animate-dotStep">·</span>
      <span className="loading-dot animate-dotStep">·</span>
    </span>
  );
}

function getScoreColor(score: number) {
  if (score < 6) {
    return "text-critical";
  }

  if (score >= 8) {
    return "text-accent";
  }

  return "text-ink";
}

function useCountUp(value: number | null) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (value === null) {
      setDisplayValue(0);
      return;
    }

    const targetValue = value;
    let frame = 0;
    let startTime: number | null = null;
    const duration = 800;

    function tick(timestamp: number) {
      if (startTime === null) {
        startTime = timestamp;
      }

      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(targetValue * eased);

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    }

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [value]);

  return displayValue;
}

export default function Home() {
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [productType, setProductType] = useState<ProductType>("web app");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activePinId, setActivePinId] = useState<number | null>(null);
  const [flashCategory, setFlashCategory] = useState<string | null>(null);
  const [redesigns, setRedesigns] = useState<Record<string, RedesignResult>>({});
  const [generatingCategory, setGeneratingCategory] = useState<string | null>(null);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const canAnalyze = Boolean(imageBase64) && !isLoading;

  const averageScore = useMemo(() => {
    if (!analysis) {
      return null;
    }

    const total = scoreCards.reduce((sum, card) => sum + analysis[card.key].score, 0);
    return (total / scoreCards.length).toFixed(1);
  }, [analysis]);
  const numericAverageScore = averageScore === null ? null : Number(averageScore);
  const countedAverageScore = useCountUp(numericAverageScore);

  async function analyzeDesign() {
    if (!imageBase64) {
      setError("Upload a screenshot before analyzing.");
      return;
    }

    setError(null);
    setAnalysis(null);
    setIsLoading(true);
    setCopied(false);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          imageBase64,
          productType
        })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "Analysis failed.");
      }

      setAnalysis(payload.analysis as Analysis);
      setActiveCategory(null);
      setActivePinId(null);
      setRedesigns({});
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Analysis failed.");
    } finally {
      setIsLoading(false);
    }
  }

  async function copyReport() {
    if (!analysis) {
      return;
    }

    await navigator.clipboard.writeText(buildMarkdownReport(analysis, productType));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  function getRowId(category: string) {
    return `score-row-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  }

  function getFeedbackForCategory(category: string) {
    const card = scoreCards.find((item) => item.label === category);
    return card ? analysis?.[card.key].feedback ?? "" : "";
  }

  async function generateFix(category: string, issue: string, shortFix: string) {
    if (!imageBase64 || !analysis) {
      return;
    }

    setGeneratingCategory(category);

    try {
      const response = await fetch("/api/redesign", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          base64Image: imageBase64.replace(/^data:image\/(?:png|jpe?g);base64,/, ""),
          issue,
          category,
          shortFix
        })
      });
      const payload = (await response.json()) as RedesignResult;

      setRedesigns((current) => ({
        ...current,
        [category]: {
          spec: payload.spec,
          explanation: payload.explanation
        }
      }));
    } catch {
      setRedesigns((current) => ({
        ...current,
        [category]: {
          spec: {
            before: "Issue identified in current design",
            after: "Resolved with targeted improvement",
            changeType: "layout",
            specificChange: "See feedback above for details",
            wcagImpact: null,
            priority: "medium",
            effort: "hours"
          }
        }
      }));
    } finally {
      setGeneratingCategory(null);
    }
  }

  function handleAnnotationClick(annotation: Annotation) {
    if (activePinId === annotation.id) {
      setActivePinId(null);
      return;
    }

    setActivePinId(annotation.id);
    setFlashCategory(annotation.category);

    window.setTimeout(() => {
      document.getElementById(getRowId(annotation.category))?.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    }, 0);

    if (flashTimerRef.current) {
      clearTimeout(flashTimerRef.current);
    }

    flashTimerRef.current = setTimeout(() => {
      setFlashCategory(null);
    }, 600);
  }

  if (analysis || isLoading) {
    return (
      <main className="h-screen overflow-hidden bg-bg text-ink">
        <section className="grid h-screen grid-cols-1 overflow-hidden lg:grid-cols-[48fr_52fr]">
          <div className="flex h-screen flex-col overflow-hidden bg-bg">
            <header className="flex h-10 shrink-0 items-center border-b border-border bg-bg px-4 font-mono text-[11px] uppercase tracking-[0.1em]">
              <span className="text-muted">Specimen /</span>
              <span className="ml-2 truncate text-ink">{fileName ?? "Untitled screenshot"}</span>
            </header>
            <div className="workspace-scroll min-h-0 flex-1 overflow-y-auto">
              {imagePreview ? (
                <AnnotatedImage
                  imageSrc={imagePreview}
                  annotations={analysis?.annotations ?? []}
                  activeCategory={activeCategory}
                  activePinId={activePinId}
                  onPinClick={handleAnnotationClick}
                  generatingCategory={generatingCategory}
                  onGenerateFix={(annotation) => {
                    void generateFix(
                      annotation.category,
                      getFeedbackForCategory(annotation.category),
                      annotation.short
                    );
                  }}
                />
              ) : null}
            </div>
          </div>

          <div className="workspace-scroll h-screen overflow-y-auto border-l border-border bg-bg">
            {isLoading ? (
              <LoadingSkeleton />
            ) : analysis ? (
              <>
                <header className="sticky top-0 z-10 border-b border-border bg-bg p-6">
                  <div className="flex items-center justify-between gap-6">
                    <div>
                      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                        Design Score
                      </p>
                      <div className="mt-1 flex items-end gap-2">
                        <span
                          className={`font-condensed text-[72px] font-bold leading-none tabular-nums ${getScoreColor(
                            numericAverageScore ?? 0
                          )}`}
                        >
                          {countedAverageScore.toFixed(1)}
                        </span>
                        <span className="pb-2 font-mono text-[20px] uppercase tracking-[0.08em] text-muted">
                          /10
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void copyReport()}
                      className="shrink-0 border border-border bg-transparent px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink transition-colors hover:bg-light"
                    >
                      {copied ? "Copied ✓" : "Copy Report"}
                    </button>
                  </div>
                </header>

                <div>
                  {scoreCards.map((card, index) => (
                    <ScoreCard
                      key={card.key}
                      category={card.label}
                      score={analysis[card.key].score}
                      feedback={analysis[card.key].feedback}
                      index={index}
                      isActive={activeCategory === card.label}
                      shouldFlash={flashCategory === card.label}
                      redesign={redesigns[card.label]}
                      isGenerating={generatingCategory === card.label}
                      onGenerateFix={() => {
                        const annotationShort =
                          analysis.annotations?.find(
                            (annotation) => annotation.category === card.label
                          )?.short ?? `Improve ${card.label.toLowerCase()}`;
                        void generateFix(card.label, analysis[card.key].feedback, annotationShort);
                      }}
                      onHoverStart={(category) => {
                        setActiveCategory(category);
                      }}
                      onHoverEnd={() => {
                        setActiveCategory(null);
                      }}
                    />
                  ))}
                  <article
                    className="result-row border-b border-l-[3px] border-l-accent bg-light px-8 py-6"
                    style={{ animationDelay: `${scoreCards.length * 60}ms` }}
                  >
                    <div className="flex items-baseline gap-2">
                      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-accent">
                        Overall ·
                      </p>
                      <h3 className="font-mono text-[14px] font-medium uppercase tracking-[0.04em] text-ink">
                        Recommendation
                      </h3>
                    </div>
                    <p className="mt-2.5 font-body text-[14px] font-normal leading-[1.65] text-muted">
                      {analysis.overallRecommendation}
                    </p>
                  </article>
                </div>
              </>
            ) : null}
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bg text-ink">
      <nav className="flex h-12 items-center justify-between border-b border-border bg-bg px-6">
        <div className="font-mono text-[13px] font-medium uppercase tracking-[0.15em] text-ink">
          DesignCritic
        </div>
        <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
          System v1.0
        </div>
      </nav>

      <section className="grid min-h-[calc(100vh-48px)] grid-cols-1 lg:grid-cols-[52fr_48fr]">
        <div className="flex flex-col justify-center px-6 py-16 sm:px-12 lg:px-16">
          <p className="mb-10 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
            — Design Analysis System
          </p>
          <h1 className="font-condensed text-[76px] font-bold leading-[0.92] text-ink sm:text-[96px]">
            <span className="block">UPLOAD.</span>
            <span className="block">ANALYZE.</span>
            <span className="block">
              IMPROVE<span className="text-accent">.</span>
            </span>
          </h1>
          <div className="mt-10 max-w-[420px] border-t border-border pt-8">
            <p className="max-w-[380px] font-body text-[15px] leading-[1.6] text-muted">
              Upload any product screenshot. Receive structured feedback across 5 design
              dimensions, scored on a 10-point rubric.
            </p>
            <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
              05 Dimensions <span className="mx-2">|</span> 10-PT Rubric{" "}
              <span className="mx-2">|</span> Markdown Export
            </p>
          </div>
        </div>

        <div className="flex min-h-[calc(100vh-48px)] flex-col justify-center bg-ink p-6 sm:p-10">
          <UploadZone
            imagePreview={imagePreview}
            fileName={fileName}
            onImageSelected={({ base64, preview, fileName: nextFileName }) => {
              setImageBase64(base64);
              setImagePreview(preview);
              setFileName(nextFileName);
              setAnalysis(null);
              setError(null);
            }}
          />

          <div className="mt-6 grid grid-cols-2">
            {productTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setProductType(type)}
                className={`border border-white/20 px-4 py-4 font-mono text-[11px] font-medium uppercase tracking-[0.1em] transition-colors ${
                  productType === type
                    ? "bg-accent text-white"
                    : "bg-transparent text-white/50 hover:text-white"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={!canAnalyze}
            onClick={() => void analyzeDesign()}
            className="mt-6 w-full bg-accent px-6 py-5 font-mono text-[12px] font-medium uppercase tracking-[0.12em] text-white transition-colors duration-150 hover:bg-[#0035CC] disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/50"
          >
            Run Analysis →
          </button>

          {error ? (
            <div className="mt-5 border border-white/20 px-4 py-4 font-body text-[14px] leading-6 text-white">
              {error}
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}
