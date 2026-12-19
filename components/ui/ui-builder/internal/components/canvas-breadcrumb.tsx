"use client";
import React, { useCallback, useEffect, useMemo } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLayerStore } from "@/lib/ui-builder/store/layer-store";
import { findAllParentLayersRecursive } from "@/lib/ui-builder/store/layer-utils";
import type { ComponentLayer } from "@/components/ui/ui-builder/types";

/** Builds the root-first ancestor path (including the layer itself). */
export function getLayerPath(
  pages: ComponentLayer[],
  layerId: string | null,
  findLayerById: (id: string | null) => ComponentLayer | undefined
): ComponentLayer[] {
  if (!layerId || !Array.isArray(pages)) return [];
  const self = findLayerById(layerId);
  if (!self) return [];
  const seen = new Set<string>([self.id]);
  const ancestors: ComponentLayer[] = [];
  for (const parent of findAllParentLayersRecursive(pages, layerId)) {
    if (!seen.has(parent.id)) {
      seen.add(parent.id);
      ancestors.push(parent);
    }
  }
  // Parents are returned nearest-first
  return [...ancestors.reverse(), self];
}

function isEditableTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el || !el.tagName) return false;
  return (
    el.isContentEditable ||
    el.tagName === "INPUT" ||
    el.tagName === "TEXTAREA" ||
    el.tagName === "SELECT"
  );
}

/**
 * Shows Page › Parent › Selected under the canvas and lets users jump to any
 * ancestor. Pressing Escape selects the parent of the current selection.
 */
export const CanvasBreadcrumb: React.FC<{ className?: string }> = ({ className }) => {
  const { pages, selectedLayerId, selectLayer, findLayerById } = useLayerStore();

  const path = useMemo(
    () => getLayerPath(pages, selectedLayerId, findLayerById),
    [pages, selectedLayerId, findLayerById]
  );

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const id = e.currentTarget.dataset.layerId;
      if (id) selectLayer(id);
    },
    [selectLayer]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || isEditableTarget(e.target)) return;
      if (path.length < 2) return;
      selectLayer(path[path.length - 2]!.id);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [path, selectLayer]);

  if (path.length === 0) return null;

  return (
    <nav
      aria-label="Selection breadcrumb"
      data-testid="canvas-breadcrumb"
      className={cn(
        "flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border bg-background/95 px-2 py-1 text-xs shadow-md backdrop-blur",
        className
      )}
    >
      {path.map((layer, index) => {
        const isLast = index === path.length - 1;
        return (
          <React.Fragment key={layer.id}>
            {index > 0 && <ChevronRight className="size-3 shrink-0 text-muted-foreground" aria-hidden />}
            <button
              type="button"
              data-layer-id={layer.id}
              onClick={handleClick}
              aria-current={isLast ? "true" : undefined}
              className={cn(
                "shrink-0 rounded px-1.5 py-0.5 whitespace-nowrap hover:bg-muted",
                isLast ? "font-medium text-foreground" : "text-muted-foreground"
              )}
            >
              {layer.name || layer.type}
            </button>
          </React.Fragment>
        );
      })}
    </nav>
  );
};
