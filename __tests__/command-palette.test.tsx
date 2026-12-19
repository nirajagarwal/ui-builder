import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { z } from "zod";
import { CommandPalette } from "@/components/ui/ui-builder/internal/components/command-palette";
import { CanvasToolbar } from "@/components/ui/ui-builder/internal/components/canvas-toolbar";
import { CanvasBreadcrumb } from "@/components/ui/ui-builder/internal/components/canvas-breadcrumb";
import { useLayerStore } from "@/lib/ui-builder/store/layer-store";
import { useEditorStore } from "@/lib/ui-builder/store/editor-store";

const registry = {
  div: { component: () => null, schema: z.object({ children: z.any() }), from: "x/y" },
  Button: { component: () => null, schema: z.object({ children: z.any() }), from: "@/components/ui/button" },
} as any;

beforeAll(() => {
  // cmdk needs these in jsdom
  Element.prototype.scrollIntoView = jest.fn();
});

beforeEach(() => {
  useEditorStore.setState({ registry, previewMode: "responsive", showLeftPanel: true, showRightPanel: true });
  useLayerStore.setState({
    pages: [
      {
        id: "1",
        type: "div",
        name: "Page 1",
        props: {},
        children: [{ id: "c1", type: "div", name: "Box", props: {}, children: [] }],
      },
    ],
    selectedLayerId: "c1",
    selectedPageId: "1",
  });
});

const pressMetaK = () =>
  act(() => {
    fireEvent.keyDown(window, { key: "k", metaKey: true });
  });

describe("CommandPalette", () => {
  it("opens with Cmd+K and runs a view command", () => {
    jest.useFakeTimers();
    render(<CommandPalette />);
    expect(screen.queryByPlaceholderText(/Type a command/)).not.toBeInTheDocument();
    pressMetaK();
    expect(screen.getByPlaceholderText(/Type a command/)).toBeInTheDocument();
    fireEvent.click(screen.getByText("Tablet (768)"));
    act(() => {
      jest.runAllTimers();
    });
    expect(useEditorStore.getState().previewMode).toBe("tablet");
    jest.useRealTimers();
  });

  it("inserts a component into the selected container", () => {
    jest.useFakeTimers();
    render(<CommandPalette />);
    pressMetaK();
    fireEvent.click(screen.getByText("Button"));
    act(() => {
      jest.runAllTimers();
    });
    const box = (useLayerStore.getState().pages[0]!.children as any[])[0];
    expect(box.children).toHaveLength(1);
    expect(box.children[0].type).toBe("Button");
    jest.useRealTimers();
  });

  it("selects the parent from the palette and toggles panels", () => {
    jest.useFakeTimers();
    render(<CommandPalette />);
    pressMetaK();
    fireEvent.click(screen.getByText("Select parent"));
    act(() => {
      jest.runAllTimers();
    });
    expect(useLayerStore.getState().selectedLayerId).toBe("1");
    pressMetaK();
    fireEvent.click(screen.getByText(/Hide left panel/));
    act(() => {
      jest.runAllTimers();
    });
    expect(useEditorStore.getState().showLeftPanel).toBe(false);
    jest.useRealTimers();
  });

  it("opens the shortcuts sheet with ?", () => {
    render(<CommandPalette />);
    act(() => {
      fireEvent.keyDown(window, { key: "?" });
    });
    expect(screen.getByTestId("shortcuts-dialog")).toBeInTheDocument();
    expect(screen.getByText("Command palette")).toBeInTheDocument();
  });
});

describe("CanvasToolbar", () => {
  it("switches breakpoint", () => {
    render(<CanvasToolbar />);
    fireEvent.click(screen.getByText("Mobile"));
    expect(useEditorStore.getState().previewMode).toBe("mobile");
    expect(screen.getByText("Mobile").closest("button")).toHaveAttribute("aria-pressed", "true");
  });
});

describe("CanvasBreadcrumb", () => {
  it("renders the path, navigates on click and on Escape", () => {
    render(<CanvasBreadcrumb />);
    expect(screen.getByTestId("canvas-breadcrumb")).toHaveTextContent("Page 1");
    act(() => {
      fireEvent.keyDown(window, { key: "Escape" });
    });
    expect(useLayerStore.getState().selectedLayerId).toBe("1");
    // Escape in an input is ignored
    useLayerStore.setState({ selectedLayerId: "c1" });
    const input = document.createElement("input");
    document.body.appendChild(input);
    act(() => {
      fireEvent.keyDown(input, { key: "Escape" });
    });
    expect(useLayerStore.getState().selectedLayerId).toBe("c1");
    fireEvent.click(screen.getByText("Page 1"));
    expect(useLayerStore.getState().selectedLayerId).toBe("1");
  });

  it("renders nothing without a selection", () => {
    useLayerStore.setState({ selectedLayerId: null });
    const { container } = render(<CanvasBreadcrumb />);
    expect(container).toBeEmptyDOMElement();
  });
});
