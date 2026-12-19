"use client";
import React, { useCallback } from "react";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/lib/ui-builder/store/editor-store";

type PreviewMode = "mobile" | "tablet" | "desktop" | "responsive";

const MODES: { mode: PreviewMode; label: string; width: string }[] = [
  { mode: "desktop", label: "Desktop", width: "1440" },
  { mode: "tablet", label: "Tablet", width: "768" },
  { mode: "mobile", label: "Mobile", width: "390" },
  { mode: "responsive", label: "Fluid", width: "↔" },
];

/**
 * Always-visible breakpoint switcher floating at the top of the canvas.
 * Mirrors the toolbar's screen size menu but is one click away.
 */
export const CanvasToolbar: React.FC<{ className?: string }> = ({ className }) => {
  const previewMode = useEditorStore((s) => s.previewMode);
  const setPreviewMode = useEditorStore((s) => s.setPreviewMode);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      setPreviewMode(e.currentTarget.dataset.mode as PreviewMode);
    },
    [setPreviewMode]
  );

  return (
    <div
      role="group"
      aria-label="Breakpoint"
      data-testid="canvas-toolbar"
      className={cn(
        "flex items-center gap-0.5 rounded-full border bg-background/95 p-0.5 text-xs shadow-md backdrop-blur",
        className
      )}
    >
      {MODES.map(({ mode, label, width }) => {
        const active = previewMode === mode;
        return (
          <button
            key={mode}
            type="button"
            data-mode={mode}
            aria-pressed={active}
            onClick={handleClick}
            className={cn(
              "rounded-full px-3 py-1 transition-colors",
              active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
            )}
          >
            {label}
            <span className="ml-1 opacity-60">{width}</span>
          </button>
        );
      })}
    </div>
  );
};
