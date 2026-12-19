import { findNearestDropZone } from "@/lib/ui-builder/context/dnd-context-colission-utils";

const zone = (id: string) => ({ id, data: { current: { type: "drop-zone" } } });
const rects = new Map<string | number, { top: number; left: number; bottom: number; right: number }>([
  ["a", { top: 100, left: 0, bottom: 108, right: 200 }],
  ["b", { top: 300, left: 0, bottom: 308, right: 200 }],
  ["layer", { top: 0, left: 0, bottom: 1000, right: 1000 }],
]);
const containers = [zone("a"), zone("b"), { id: "layer", data: { current: { type: "layer" } } }];

describe("findNearestDropZone", () => {
  it("snaps to the nearest drop zone within range", () => {
    const res = findNearestDropZone(rects, containers, { x: 50, y: 120 }, 28);
    expect(res.map((c) => c.id)).toEqual(["a"]);
  });
  it("returns nothing when no zone is close enough", () => {
    expect(findNearestDropZone(rects, containers, { x: 50, y: 200 }, 28)).toEqual([]);
  });
  it("ignores non drop-zone droppables", () => {
    expect(findNearestDropZone(rects, [containers[2]!], { x: 5, y: 5 }, 28)).toEqual([]);
  });
});
