import { computeFitTransform } from "@/components/ui/ui-builder/internal/editor-panel";

describe("computeFitTransform", () => {
  it("never scales above 100%", () => {
    const { scale } = computeFitTransform(2000, 390);
    expect(scale).toBe(1);
  });

  it("scales a wide frame down to fit the container", () => {
    const { scale } = computeFitTransform(648, 1440);
    expect(scale).toBeCloseTo(600 / 1440, 5);
  });

  it("centers the frame horizontally", () => {
    const { x, scale } = computeFitTransform(1000, 400);
    // frame left edge = x + 50 * scale should equal (container - frame) / 2
    expect(x + 50 * scale).toBeCloseTo((1000 - 400 * scale) / 2, 5);
  });

  it("clamps to the minimum scale", () => {
    const { scale } = computeFitTransform(100, 100000);
    expect(scale).toBe(0.1);
  });
});
