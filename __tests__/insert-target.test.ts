import { z } from "zod";
import { getInsertTarget } from "@/lib/ui-builder/utils/insert-target";
import type { ComponentLayer, ComponentRegistry } from "@/components/ui/ui-builder/types";

const registry = {
  div: { component: () => null, schema: z.object({ children: z.any() }), from: "x" },
  span: { component: () => null, schema: z.object({ children: z.string() }), from: "x" },
} as unknown as ComponentRegistry;

const text: ComponentLayer = { id: "t", type: "span", name: "t", props: {}, children: "hi" };
const other: ComponentLayer = { id: "o", type: "span", name: "o", props: {}, children: "yo" };
const box: ComponentLayer = { id: "box", type: "div", name: "box", props: {}, children: [text, other] };
const page: ComponentLayer = { id: "page", type: "div", name: "page", props: {}, children: [box] };
const all = [page, box, text, other];
const find = (id: string | null) => all.find((l) => l.id === id);

describe("getInsertTarget", () => {
  it("appends to the page when nothing is selected", () => {
    expect(getInsertTarget([page], null, "page", registry, find)).toEqual({ parentId: "page", parentType: "div" });
  });
  it("inserts inside a container", () => {
    expect(getInsertTarget([page], "box", "page", registry, find)).toEqual({ parentId: "box", parentType: "div" });
  });
  it("inserts after a leaf in its parent", () => {
    expect(getInsertTarget([page], "t", "page", registry, find)).toEqual({ parentId: "box", parentType: "div", position: 1 });
  });
  it("returns null when the page is missing", () => {
    expect(getInsertTarget([], null, "nope", registry, find)).toBeNull();
  });
});
