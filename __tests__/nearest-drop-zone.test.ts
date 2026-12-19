import { pickDropZone, type DropZoneEntry } from "@/lib/ui-builder/context/dnd-context-colission-utils";

const zone = (id: string, rect: DropZoneEntry["rect"], inFrame = true, type = "drop-zone"): DropZoneEntry => ({
  container: { id, data: { current: { type } } },
  rect,
  inFrame,
});

const entries = [
  zone("a", { top: 100, left: 0, bottom: 108, right: 200 }),
  zone("b", { top: 300, left: 0, bottom: 308, right: 200 }),
  zone("layer", { top: 0, left: 0, bottom: 1000, right: 1000 }, true, "layer"),
];

describe("pickDropZone", () => {
  it("returns the zone containing the pointer", () => {
    expect(pickDropZone(entries, { x: 50, y: 104 }, { x: 0, y: 0 }, 1).map((c) => c.id)).toEqual(["a"]);
  });
  it("snaps to the nearest zone within range", () => {
    expect(pickDropZone(entries, { x: 50, y: 120 }, { x: 0, y: 0 }, 1).map((c) => c.id)).toEqual(["a"]);
  });
  it("returns nothing when no zone is close enough", () => {
    expect(pickDropZone(entries, { x: 50, y: 200 }, { x: 0, y: 0 }, 1)).toEqual([]);
  });
  it("accounts for zoom when measuring snap distance", () => {
    // 40 content px away at 0.5 scale = 20 screen px: inside the 28px threshold
    expect(pickDropZone(entries, { x: 50, y: 148 }, { x: 0, y: 0 }, 0.5).map((c) => c.id)).toEqual(["a"]);
    // at scale 1 the same offset is 40 screen px: outside
    expect(pickDropZone(entries, { x: 50, y: 148 }, { x: 0, y: 0 }, 1)).toEqual([]);
  });
  it("ignores non drop-zone droppables", () => {
    expect(pickDropZone([entries[2]!], { x: 5, y: 5 }, { x: 0, y: 0 }, 1)).toEqual([]);
  });
  it("uses screen coordinates for nodes outside the frame", () => {
    const outside = zone("o", { top: 10, left: 10, bottom: 20, right: 20 }, false);
    expect(pickDropZone([outside], { x: 999, y: 999 }, { x: 15, y: 15 }, 1).map((c) => c.id)).toEqual(["o"]);
  });
});
