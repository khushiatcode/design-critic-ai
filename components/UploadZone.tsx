"use client";

import { ChangeEvent, DragEvent, useRef, useState } from "react";

type UploadZoneProps = {
  imagePreview: string | null;
  fileName: string | null;
  onImageSelected: (payload: { base64: string; preview: string; fileName: string }) => void;
};

const acceptedTypes = ["image/png", "image/jpeg", "image/jpg"];

export function UploadZone({ imagePreview, fileName, onImageSelected }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File | undefined) {
    setError(null);

    if (!file) {
      return;
    }

    if (!acceptedTypes.includes(file.type)) {
      setError("Upload a PNG or JPG screenshot.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      onImageSelected({
        base64: result,
        preview: result,
        fileName: file.name
      });
    };
    reader.onerror = () => setError("Could not read this image. Try a different file.");
    reader.readAsDataURL(file);
  }

  function onInputChange(event: ChangeEvent<HTMLInputElement>) {
    void handleFile(event.target.files?.[0]);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    void handleFile(event.dataTransfer.files?.[0]);
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            inputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={`relative flex min-h-[360px] cursor-pointer flex-col items-center justify-center overflow-hidden border border-dashed p-6 text-center transition-colors duration-150 ${
          isDragging
            ? "border-white/60 bg-white/10"
            : "border-white/25 bg-transparent hover:bg-white/[0.03]"
        }`}
      >
        <span className="absolute left-0 top-0 h-1 w-1 bg-accent" />
        <span className="absolute right-0 top-0 h-1 w-1 bg-accent" />
        <span className="absolute bottom-0 left-0 h-1 w-1 bg-accent" />
        <span className="absolute bottom-0 right-0 h-1 w-1 bg-accent" />
        {imagePreview ? (
          <div className="w-full">
            <div className="mx-auto max-h-[260px] max-w-full overflow-hidden border border-white/20 bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imagePreview}
                alt="Uploaded UI screenshot preview"
                className="max-h-[260px] w-full object-contain"
              />
            </div>
            <p className="mt-5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white">
              {fileName}
            </p>
            <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-white/40">
              Click or drop another screenshot to replace it
            </p>
          </div>
        ) : (
          <div className="max-w-sm text-center">
            <p className="font-mono text-[12px] font-medium uppercase tracking-[0.16em] text-white">
              Drop screenshot
            </p>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.1em] text-white/40">
              or click to browse
            </p>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg"
          className="sr-only"
          onChange={onInputChange}
        />
      </div>

      {error ? (
        <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-white">
          {error}
        </p>
      ) : null}
    </div>
  );
}
