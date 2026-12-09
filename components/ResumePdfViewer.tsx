"use client";

import React, { useEffect, useRef, useState } from "react";

interface ResumePdfViewerProps {
  url: string;
}

export function ResumePdfViewer({ url }: ResumePdfViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [width, setWidth] = useState<number>(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextWidth = Math.floor(el.clientWidth);
      if (nextWidth > 0) setWidth(nextWidth);
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || width <= 0) return;

    let cancelled = false;
    const activeTasks: Array<{ cancel: () => void }> = [];

    async function renderPdf() {
      try {
        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

        const loadingTask = pdfjsLib.getDocument({ url });
        const pdf = await loadingTask.promise;
        if (cancelled || !container) return;

        const dpr = window.devicePixelRatio || 1;
        const renderMultiplier = Math.min(4, Math.max(dpr * 2, 3));
        const fragment = document.createDocumentFragment();

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          const page = await pdf.getPage(pageNum);
          if (cancelled) return;

          const baseViewport = page.getViewport({ scale: 1 });
          const targetWidth = Math.min(width, 540);
          const fitScale = targetWidth / baseViewport.width;
          const cssViewport = page.getViewport({ scale: fitScale });
          const renderViewport = page.getViewport({
            scale: fitScale * renderMultiplier,
          });

          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(renderViewport.width);
          canvas.height = Math.floor(renderViewport.height);
          canvas.style.width = `${Math.floor(cssViewport.width)}px`;
          canvas.style.height = `${Math.floor(cssViewport.height)}px`;
          canvas.className =
            "block mx-auto rounded-xl border border-[var(--color-border)] bg-white";

          const context = canvas.getContext("2d");
          if (!context) continue;

          const task = page.render({
            canvasContext: context,
            canvas,
            viewport: renderViewport,
          });
          activeTasks.push(task);
          await task.promise;
          if (cancelled) return;

          fragment.appendChild(canvas);
        }

        container.replaceChildren(fragment);
        setStatus("ready");
      } catch {
        if (!cancelled) {
          setStatus("error");
        }
      }
    }

    void renderPdf();

    return () => {
      cancelled = true;
      for (const task of activeTasks) {
        try {
          task.cancel();
        } catch {
          // Ignore cancellation errors
        }
      }
    };
  }, [url, width]);

  return (
    <div className="w-full">
      {status === "loading" && (
        <div className="w-full h-[640px] rounded-xl bg-[var(--color-card-soft)] flex items-center justify-center text-[0.9rem] text-[var(--color-text-muted)]">
          Loading resume...
        </div>
      )}

      {status === "error" && (
        <div className="w-full rounded-xl bg-[var(--color-card-soft)] p-6 text-[0.9rem] text-[var(--color-text-muted)]">
          Could not render PDF inline. Use{" "}
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-link"
          >
            Open in new tab
          </a>{" "}
          or{" "}
          <a href={url} download className="editorial-link">
            Download PDF
          </a>
          .
        </div>
      )}

      <div
        ref={containerRef}
        aria-label="Tarun Saxena Resume PDF"
        className={
          status === "ready" ? "w-full space-y-4" : "w-full h-0 overflow-hidden"
        }
      />
    </div>
  );
}

export default ResumePdfViewer;
