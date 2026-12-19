import { getLayerTextPreview, getLayerIconKind } from "@/lib/ui-builder/utils/layer-label";
import { getLayerPath } from "@/components/ui/ui-builder/internal/components/canvas-breadcrumb";
import type { ComponentLayer } from "@/components/ui/ui-builder/types";

const mk = (id: string, children: ComponentLayer["children"], type = "div"): ComponentLayer => ({
  id, type, name: id, props: {}, children,
});

describe("getLayerTextPreview", () => {
  it("returns own string children", () => {
    expect(getLayerTextPreview(mk("a", "Hello"))).toBe("Hello");
  });
  it("finds nested text and truncates long text", () => {
    const long = "x".repeat(60);
    const layer = mk("a", [mk("b", [mk("c", long, "span")])]);
    const preview = getLayerTextPreview(layer)!;
    expect(preview.length).toBe(24);
    expect(preview.endsWith("…")).toBe(true);
  });
  it("returns null for empty or non-text layers", () => {
    expect(getLayerTextPreview(mk("a", "   "))).toBeNull();
    expect(getLayerTextPreview(mk("a", []))).toBeNull();
  });
});

describe("getLayerIconKind", () => {
  it.each([
    ["Flexbox", "container"], ["Grid", "grid"], ["h1", "text"], ["Button", "button"],
    ["img", "image"], ["input", "input"], ["Icon", "icon"], ["Whatever", "generic"],
  ])("%s -> %s", (type, kind) => {
    expect(getLayerIconKind(type)).toBe(kind);
  });
});

describe("getLayerPath", () => {
  const leaf = mk("leaf", "t", "span");
  const mid = mk("mid", [leaf]);
  const page = mk("page", [mid]);
  const find = (id: string | null) => {
    const all = [page, mid, leaf];
    return all.find((l) => l.id === id);
  };
  it("returns root-first path", () => {
    expect(getLayerPath([page], "leaf", find).map((l) => l.id)).toEqual(["page", "mid", "leaf"]);
  });
  it("handles missing selection", () => {
    expect(getLayerPath([page], null, find)).toEqual([]);
    expect(getLayerPath([page], "nope", find)).toEqual([]);
  });
});
