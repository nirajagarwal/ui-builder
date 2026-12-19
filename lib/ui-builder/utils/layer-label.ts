import type { ComponentLayer } from "@/components/ui/ui-builder/types";

const MAX_PREVIEW = 24;

/**
 * Returns a short text preview for a layer (its own string children or the
 * first string child found among its direct/nested children), or null.
 */
export function getLayerTextPreview(layer: ComponentLayer): string | null {
  const find = (l: ComponentLayer, depth: number): string | null => {
    if (typeof l.children === "string") {
      const t = l.children.trim();
      return t.length > 0 ? t : null;
    }
    if (depth >= 2 || !Array.isArray(l.children)) return null;
    for (const child of l.children) {
      const found = find(child, depth + 1);
      if (found) return found;
    }
    return null;
  };

  const text = find(layer, 0);
  if (!text) return null;
  const singleLine = text.replace(/\s+/g, " ");
  return singleLine.length > MAX_PREVIEW
    ? `${singleLine.slice(0, MAX_PREVIEW - 1)}…`
    : singleLine;
}

export type LayerIconKind =
  | "page"
  | "container"
  | "grid"
  | "text"
  | "button"
  | "image"
  | "input"
  | "icon"
  | "generic";

/** Maps a component type to a coarse icon kind used by the layers panel. */
export function getLayerIconKind(type: string): LayerIconKind {
  const t = type.replaceAll("_", "").toLowerCase();
  if (t === "div" || t === "flexbox" || t === "section" || t === "main" || t === "header" || t === "footer" || t === "nav" || t === "card") {
    return "container";
  }
  if (t === "grid") return "grid";
  if (/^(h[1-6]|p|span|label|markdown|a|blockquote|code)$/.test(t)) return "text";
  if (t === "button" || t === "toggle") return "button";
  if (t === "img" || t === "image" || t === "avatar") return "image";
  if (t === "input" || t === "textarea" || t === "select" || t === "checkbox" || t === "switch") return "input";
  if (t === "icon") return "icon";
  return "generic";
}
