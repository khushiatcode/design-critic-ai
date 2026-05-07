"use client";

import html2canvas from "html2canvas";
import { useRef, useState } from "react";

export type Annotation = {
  id: number;
  x: number;
  y: number;
  category: string;
  short: string;
  severity: "high" | "low";
};

type AnnotatedImageProps = {
  imageSrc: string;
  annotations: Annotation[];
  activeCategory: string | null;
  activePinId: number | null;
  onPinClick: (annotation: Annotation) => void;
  onGenerateFix: (annotation: Annotation) => void;
  generatingCategory: string | null;
};

function clampCoordinate(value: number) {
  return Math.max(0, Math.min(100, value));
}

export function AnnotatedImage({
  imageSrc,
  annotations,
  activeCategory,
  activePinId,
  onPinClick,
  onGenerateFix,
  generatingCategory
}: AnnotatedImageProps) {
  const annotationContainerRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  async function downloadAnnotatedScreenshot() {
    if (!annotationContainerRef.current) {
      return;
    }

    setIsDownloading(true);

    try {
      const canvas = await html2canvas(annotationContainerRef.current, {
        useCORS: true,
        allowTaint: true,
        scale: 2,
        logging: false,
        backgroundColor: null
      });
      canvas.toBlob((blob) => {
        if (!blob) {
          return;
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "designcritic-analysis.png";
        link.click();
        URL.revokeObjectURL(url);
      }, "image/png");
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div>
      <div className="bg-bg">
        <div
          className="relative mx-auto w-full overflow-hidden bg-bg [transform:translateZ(0)]"
          ref={annotationContainerRef}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageSrc} alt="Annotated uploaded UI screenshot" className="block w-full" />

          {annotations.map((annotation, index) => {
            const isCategoryActive = activeCategory === annotation.category;
            const isPinActive = activePinId === annotation.id;
            const isActive = isCategoryActive || isPinActive;

            return (
              <div
                key={annotation.id}
                className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${clampCoordinate(annotation.x)}%`,
                  top: `${clampCoordinate(annotation.y)}%`
                }}
              >
                <button
                  type="button"
                  aria-label={`${annotation.category}: ${annotation.short}`}
                  onClick={() => onPinClick(annotation)}
                  className={`annotation-pin flex h-[18px] w-[18px] items-center justify-center bg-accent font-mono text-[10px] font-medium leading-none text-white opacity-70 transition-opacity hover:opacity-100 ${
                    isActive ? "annotation-pin-active" : ""
                  }`}
                  style={{
                    animationDelay: `${index * 150}ms`
                  }}
                >
                  <span className="pointer-events-none">{annotation.id}</span>
                </button>
                {isPinActive ? (
                  <span
                    className={`absolute top-1/2 max-w-56 -translate-y-1/2 whitespace-nowrap bg-accent px-2 py-1 text-left font-mono text-[11px] font-normal uppercase leading-4 tracking-[0.08em] text-white ${
                      annotation.x > 72 ? "right-[calc(100%+6px)]" : "left-[calc(100%+6px)]"
                    }`}
                  >
                    {annotation.short}
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        onGenerateFix(annotation);
                      }}
                      className="ml-2 bg-white px-1 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-accent"
                    >
                      {generatingCategory === annotation.category ? "Generating ···" : "Generate Fix"}
                    </button>
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={() => void downloadAnnotatedScreenshot()}
        className="m-4 w-[calc(100%-2rem)] border border-border bg-transparent px-5 py-3 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink transition-colors hover:bg-light disabled:cursor-not-allowed disabled:text-muted"
        disabled={isDownloading}
      >
        {isDownloading ? "Capturing ···" : "Download PNG"}
      </button>
    </div>
  );
}
