import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { z } from "zod";
import { ComponentLibrary } from "@/components/ui/ui-builder/internal/components/component-library";
import { useLayerStore } from "@/lib/ui-builder/store/layer-store";
import { useEditorStore } from "@/lib/ui-builder/store/editor-store";

const registry = {
  div: { component: () => null, schema: z.object({ className: z.string().optional(), children: z.any() }), from: "@/components/ui/ui-builder/primitives" },
  Button: { component: () => null, schema: z.object({ children: z.any() }), from: "@/components/ui/button" },
  Badge: { component: () => null, schema: z.object({ children: z.any() }), from: "@/components/ui/badge" },
  TabsTrigger: { component: () => null, schema: z.object({ children: z.any() }), from: "@/components/ui/tabs", childOf: ["TabsList"] },
} as any;

const block = {
  name: "hero",
  category: "marketing",
  template: { id: "b1", type: "div", name: "Hero", props: {}, children: [] },
};

describe("ComponentLibrary", () => {
  beforeEach(() => {
    useEditorStore.setState({ registry, blocks: { hero: block } as any });
    useLayerStore.setState({
      pages: [{ id: "1", type: "div", name: "Page 1", props: {}, children: [] }],
      selectedLayerId: null,
      selectedPageId: "1",
    });
  });

  it("lists components and hides child-only components without a valid parent", () => {
    render(<ComponentLibrary />);
    expect(screen.getByTestId("library-item-Button")).toBeInTheDocument();
    expect(screen.queryByTestId("library-item-TabsTrigger")).not.toBeInTheDocument();
    expect(screen.getByTestId("library-block-hero")).toBeInTheDocument();
  });

  it("filters by search", () => {
    render(<ComponentLibrary />);
    fireEvent.change(screen.getByLabelText("Search components"), { target: { value: "badg" } });
    expect(screen.getByTestId("library-item-Badge")).toBeInTheDocument();
    expect(screen.queryByTestId("library-item-Button")).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Search components"), { target: { value: "zzz" } });
    expect(screen.getByText("No components found")).toBeInTheDocument();
  });

  it("adds a component to the page on click and selects it", () => {
    render(<ComponentLibrary />);
    act(() => {
      fireEvent.click(screen.getByTestId("library-item-Button"));
    });
    const page = useLayerStore.getState().pages[0]!;
    expect(Array.isArray(page.children) && page.children).toHaveLength(1);
    expect((page.children as any[])[0].type).toBe("Button");
    expect(useLayerStore.getState().selectedLayerId).toBe((page.children as any[])[0].id);
  });

  it("inserts a block with fresh ids", () => {
    render(<ComponentLibrary />);
    act(() => {
      fireEvent.click(screen.getByTestId("library-block-hero"));
    });
    const child = (useLayerStore.getState().pages[0]!.children as any[])[0];
    expect(child.type).toBe("div");
    expect(child.id).not.toBe("b1");
  });
});
