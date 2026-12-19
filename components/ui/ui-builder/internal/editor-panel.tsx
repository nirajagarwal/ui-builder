"use client";
import React, {
  useCallback,
  useMemo,
  useState,
  useRef,
  useEffect,
} from "react";
import { Plus, Crosshair, ZoomIn, ZoomOut, MousePointer } from "lucide-react";
import { countLayers, useLayerStore } from "@/lib/ui-builder/store/layer-store";
import type { ComponentLayer, Variable, FunctionRegistry } from "@/components/ui/ui-builder/types";
import {
  TransformWrapper,
  TransformComponent,
  useControls,
} from "react-zoom-pan-pinch";

import LayerRenderer from "@/components/ui/ui-builder/layer-renderer";
import { MaybeDndContextProvider, useComponentDragContext } from "@/lib/ui-builder/context/dnd-context";
import { useDndContext } from "@/lib/ui-builder/context/dnd-contexts";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/lib/ui-builder/store/editor-store";
import { AddComponentsPopover } from "@/components/ui/ui-builder/internal/components/add-component-popover";
import { Button } from "@/components/ui/button";
import { ResizableWrapper } from "@/components/ui/ui-builder/internal/canvas/resizable-wrapper";
import AutoFrame from "@/components/ui/ui-builder/internal/canvas/auto-frame";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import { CanvasToolbar } from "@/components/ui/ui-builder/internal/components/canvas-toolbar";
import { CanvasBreadcrumb } from "@/components/ui/ui-builder/internal/components/canvas-breadcrumb";
import { LayerContextMenuPortal } from "@/components/ui/ui-builder/internal/components/layer-context-menu-portal";

// Static style objects to prevent recreation on every render
const WRAPPER_STYLE = {
  width: "100%",
  height: "100%",
} as const;

const CONTENT_STYLE = {
  width: "100%",
  height: "100%",
} as const;

const TRANSFORM_DIV_STYLE = {
  minHeight: "100vh",
  padding: "50px",
} as const;

const WHEEL_CONFIG = { step: 0.1 } as const;
const DOUBLE_CLICK_CONFIG = { disabled: false } as const;

type FitFn = () => void;

const FIT_PADDING = 24;
const TRANSFORM_PADDING = 50; // matches TRANSFORM_DIV_STYLE padding
const MIN_FIT_SCALE = 0.1;

/**
 * Computes the scale/offset that centers a frame of `frameWidth` inside the container.
 * Never scales above 100%.
 */
export function computeFitTransform(
  containerWidth: number,
  frameWidth: number
): { x: number; y: number; scale: number } {
  const available = Math.max(containerWidth - FIT_PADDING * 2, 1);
  const scale = Math.min(1, Math.max(MIN_FIT_SCALE, available / Math.max(frameWidth, 1)));
  const x = (containerWidth - frameWidth * scale) / 2 - TRANSFORM_PADDING * scale;
  const y = FIT_PADDING - TRANSFORM_PADDING * scale;
  return { x, y, scale };
}

/**
 * Lives inside TransformWrapper. Fits the frame to the available canvas space
 * whenever the preview mode or container size changes, and exposes `fit` for the Reset button.
 */
const FitController: React.FC<{
  containerRef: React.RefObject<HTMLDivElement | null>;
  frameWidth: number;
  fitRef: React.MutableRefObject<FitFn | null>;
  refitKey: string;
}> = ({ containerRef, frameWidth, fitRef, refitKey }) => {
  const { setTransform } = useControls();
  const frameWidthRef = useRef(frameWidth);
  frameWidthRef.current = frameWidth;
  // Keep the library function in a ref so `fit` stays referentially stable
  const setTransformRef = useRef(setTransform);
  setTransformRef.current = setTransform;
  const canFit = typeof setTransform === "function";

  const fit = useCallback(() => {
    const el = containerRef.current;
    const set = setTransformRef.current;
    if (!el || typeof set !== "function") return;
    const width = el.clientWidth;
    if (!width) return;
    const { x, y, scale } = computeFitTransform(width, frameWidthRef.current);
    set(x, y, scale, 200);
  }, [containerRef]);

  useEffect(() => {
    fitRef.current = canFit ? fit : null;
    return () => {
      fitRef.current = null;
    };
  }, [fit, fitRef, canFit]);

  // Refit when the preview mode changes
  useEffect(() => {
    const id = setTimeout(fit, 50);
    return () => clearTimeout(id);
  }, [fit, refitKey]);

  // Refit when the container is resized (panel drag, window resize)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let timeout: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver(() => {
      clearTimeout(timeout);
      timeout = setTimeout(fit, 120);
    });
    observer.observe(el);
    return () => {
      clearTimeout(timeout);
      observer.disconnect();
    };
  }, [containerRef, fit]);

  return null;
};

const ZoomControls: React.FC<{ onPointerEventsToggle: (enabled: boolean) => void; pointerEventsEnabled: boolean; fitRef?: React.MutableRefObject<FitFn | null> }> = ({ 
  onPointerEventsToggle, 
  pointerEventsEnabled,
  fitRef,
}) => {
  const { zoomIn, zoomOut, resetTransform } = useControls();

  const handleZoomIn = useCallback(() => zoomIn(), [zoomIn]);
  const handleZoomOut = useCallback(() => zoomOut(), [zoomOut]);
  const handleReset = useCallback(() => {
    if (fitRef?.current) {
      fitRef.current();
    } else {
      resetTransform();
    }
  }, [resetTransform, fitRef]);
  const handleTogglePointerEvents = useCallback(() => {
    onPointerEventsToggle(!pointerEventsEnabled);
  }, [onPointerEventsToggle, pointerEventsEnabled]);

  return (
    <TooltipProvider>
      <div className="absolute bottom-24 md:bottom-4 right-4 z-[1000] flex shadow-lg rounded-full">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              data-testid="button-ZoomIn"
              variant="secondary"
              className="size-14 md:size-10 rounded-l-full rounded-r-none border-r border-border [&_svg]:size-7 [&_svg]:md:size-4"
              onClick={handleZoomIn}
            >
              <span className="sr-only">Zoom in</span>
              <ZoomIn className="text-secondary-foreground" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p>Zoom in</p>
          </TooltipContent>
        </Tooltip>
        
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              data-testid="button-ZoomOut"
              variant="secondary"
              className="size-14 md:size-10 rounded-none border-r border-border [&_svg]:size-7 [&_svg]:md:size-4"
              onClick={handleZoomOut}
            >
              <span className="sr-only">Zoom out</span>
              <ZoomOut className="text-secondary-foreground" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p>Zoom out</p>
          </TooltipContent>
        </Tooltip>
        
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              data-testid="button-Reset"
              variant="secondary"
              className="size-14 md:size-10 rounded-none border-r border-border [&_svg]:size-7 [&_svg]:md:size-4"
              onClick={handleReset}
            >
              <span className="sr-only">Reset</span>
              <Crosshair className="text-secondary-foreground" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p>Fit to screen</p>
          </TooltipContent>
        </Tooltip>
        
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              data-testid="button-PointerEvents"
              variant={pointerEventsEnabled ? "default" : "secondary"}
              className="size-14 md:size-10 rounded-r-full rounded-l-none [&_svg]:size-7 [&_svg]:md:size-4"
              onClick={handleTogglePointerEvents}
            >
              <span className="sr-only">{pointerEventsEnabled ? "Disable pointer events" : "Enable pointer events"}</span>
              <MousePointer className={pointerEventsEnabled ? "text-primary-foreground" : "text-secondary-foreground"} />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">
            <p>{pointerEventsEnabled ? "Disable page interaction" : "Enable page interaction"}</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
};

interface EditorPanelProps {
  className?: string;
}

const EditorPanel: React.FC<EditorPanelProps> = ({ className }) => {
  const {
    selectLayer,
    selectedLayerId,
    findLayerById,
    selectedPageId,
    variables,
  } = useLayerStore();
  const previewMode = useEditorStore((state) => state.previewMode);
  const componentRegistry = useEditorStore((state) => state.registry);
  const functionRegistry = useEditorStore((state) => state.functionRegistry);
  const selectedLayer = findLayerById(selectedLayerId) as ComponentLayer;
  const selectedPage = findLayerById(selectedPageId) as ComponentLayer;

  const onSelectElement = useCallback(
    (layerId: string) => {
      selectLayer(layerId);
    },
    [selectLayer]
  );

  return (
    <MaybeDndContextProvider>
      <EditorPanelContent
        className={className}
        selectedLayerId={selectedLayerId}
        selectedPageId={selectedPageId}
        selectedLayer={selectedLayer}
        selectedPage={selectedPage}
        previewMode={previewMode}
        componentRegistry={componentRegistry}
        variables={variables}
        functionRegistry={functionRegistry}
        autoZoomToSelected={false}
        onSelectElement={onSelectElement}
      />
    </MaybeDndContextProvider>
  );
};

export default EditorPanel;

interface EditorPanelContentProps {
  className?: string;
  selectedLayerId: string | null;
  selectedPageId: string;
  selectedLayer: ComponentLayer;
  selectedPage: ComponentLayer;
  previewMode: string;
  componentRegistry: any;
  variables: Variable[];
  functionRegistry: FunctionRegistry | undefined;
  autoZoomToSelected?: boolean;
  onSelectElement: (layerId: string) => void;
}

// Inner component that can access ComponentDragContext
const EditorPanelContent: React.FC<EditorPanelContentProps> = ({ 
  className,
  selectedPageId,
  selectedLayerId,
  selectedLayer,
  selectedPage,
  previewMode,
  componentRegistry,
  variables,
  functionRegistry,
  autoZoomToSelected,
  onSelectElement,
}) => {
  const { isDragging: isComponentDragging } = useComponentDragContext();
  const { newComponentType } = useDndContext();
  const [resizing, setResizing] = useState(false);
  const [frameSize, setFrameSize] = useState<{ width: number; height: number }>({ 
    width: 1000, 
    height: 1000 
  });
  const [pointerEventsEnabled, setPointerEventsEnabled] = useState(true);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fitRef = useRef<FitFn | null>(null);
  
  const handleResizingChange = useCallback((isDragging: boolean) => {
    setResizing(isDragging);
  }, []);

  const handleSizeChange = useCallback((width: number, height: number) => {
    setFrameSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
  }, []);

  // Pixel width of the frame for the active preview mode (used to fit it on screen)
  const fitFrameWidth = useMemo(() => {
    switch (previewMode) {
      case "mobile": return 390;
      case "tablet": return 768;
      case "desktop": return 1440;
      default: return frameSize.width;
    }
  }, [previewMode, frameSize.width]);

  const handlePointerEventsToggle = useCallback((enabled: boolean) => {
    setPointerEventsEnabled(enabled);
  }, []);

  const layers = selectedPage.children;

  // Memoize totalLayers calculation separately to avoid recalculating on every render
  const totalLayers = useMemo(() => countLayers(layers), [layers]);
  
  const editorConfig = useMemo(
    () => ({
      zIndex: 1,
      totalLayers: totalLayers,
      selectedLayer: selectedLayer,
      onSelectElement: onSelectElement,
    }),
    [
      totalLayers,
      selectedLayer,
      onSelectElement,
    ]
  );

  const widthClass = useMemo(() => {
    if (previewMode === "responsive") {
      return "w-full";
    } else if (previewMode === "mobile") {
      return "w-[390px]";
    } else if (previewMode === "tablet") {
      return "w-[768px]";
    } else if (previewMode === "desktop") {
      return "w-[1440px]";
    } else {
      return "w-full";
    }
  }, [previewMode]);

  const heightClass = useMemo(() => {
    if (previewMode === "responsive") {
      return "";
    } else if (previewMode === "mobile") {
      // iPhone 13 / 14 viewport: 390×844
      return "h-[844px]";
    } else if (previewMode === "tablet") {
      // iPad portrait viewport: 768×1024
      return "h-[1024px]";
    } else if (previewMode === "desktop") {
      // MacBook Air 13" viewport: 1440×900
      return "h-[900px]";
    } else {
      return "h-full";
    }
  }, [previewMode]);


  // Memoize ResizableWrapper props
  const resizableProps = useMemo(() => ({
    isResizable: previewMode === "responsive",
    onDraggingChange: handleResizingChange,
    onSizeChange: handleSizeChange
  }), [previewMode, handleResizingChange, handleSizeChange]);

  // Memoize AutoFrame props
  const autoFrameProps = useMemo(() => ({
    height: frameSize.height,
    className: cn("shadow-lg", widthClass, heightClass),
    // While dragging a new component in from outside, the iframe must not swallow pointer
    // events or the parent document stops receiving pointermove/pointerup.
    pointerEventsEnabled: pointerEventsEnabled && !newComponentType
  }), [frameSize.height, widthClass, heightClass, pointerEventsEnabled, newComponentType]);

  // Memoize LayerRenderer props
  const layerRendererProps = useMemo(() => ({
    className: "contents",
    page: selectedPage,
    editorConfig: editorConfig,
    componentRegistry: componentRegistry,
    variables: variables,
    functionRegistry: functionRegistry,
  }), [selectedPage, editorConfig, componentRegistry, variables, functionRegistry]);

  const getPageTypeRenderer = useEditorStore((state) => state.getPageTypeRenderer);
  const pageTypeRenderer = useMemo(
    () => getPageTypeRenderer(selectedPage?.pageType ?? ""),
    [getPageTypeRenderer, selectedPage?.pageType]
  );

  const pageTypeRendererProps = useMemo(() => {
    if (!pageTypeRenderer) return null;
    return {
      page: selectedPage,
      componentRegistry,
      editorConfig,
      variables,
      functionRegistry,
    };
  }, [pageTypeRenderer, selectedPage, componentRegistry, editorConfig, variables, functionRegistry]);

  const renderer = useMemo(
    () => {
      // When skipAutoFrame is true, the custom renderer owns the full canvas area
      if (pageTypeRenderer?.skipAutoFrame && pageTypeRendererProps) {
        return pageTypeRenderer.renderEditorCanvas(pageTypeRendererProps);
      }

      // Default path: keep AutoFrame + ResizableWrapper
      // Custom renderers that don't skipAutoFrame render inside the same AutoFrame chrome
      const canvasContent = pageTypeRenderer && pageTypeRendererProps
        ? <>{pageTypeRenderer.renderEditorCanvas(pageTypeRendererProps)}<LayerContextMenuPortal /></>
        : <><LayerRenderer {...layerRendererProps} /><LayerContextMenuPortal /></>;

      return (
        <ResizableWrapper {...resizableProps}>
          <div
            id="editor-panel-content"
            className={cn("overflow-visible ", widthClass)}
          >
            <AutoFrame {...autoFrameProps} ref={frameRef}>
              {canvasContent}
            </AutoFrame>
          </div>
        </ResizableWrapper>
      );
    },
    [resizableProps, widthClass, autoFrameProps, layerRendererProps, pageTypeRenderer, pageTypeRendererProps]
  );

  
  // Use static objects for consistent styles (defined outside component would be better)
  const wrapperStyle = WRAPPER_STYLE;
  const contentStyle = CONTENT_STYLE;
  const transformDivStyle = TRANSFORM_DIV_STYLE;
  const wheelConfig = WHEEL_CONFIG;
  const doubleClickConfig = DOUBLE_CLICK_CONFIG;

  // Disable panning when either resizing the viewport OR dragging components
  const panningConfig = useMemo(() => ({ 
    disabled: resizing || isComponentDragging 
  }), [resizing, isComponentDragging]);

  return (
    <div
      id="editor-panel-container"
      ref={containerRef}
      className={cn(
        "flex flex-col relative size-full bg-fixed bg-[radial-gradient(hsl(var(--border))_1px,hsl(var(--primary)/0.05)_1px)] [background-size:16px_16px] will-change-auto",
        className
      )}
    >
      <TransformWrapper
        initialScale={0.8}
        initialPositionX={-30}
        initialPositionY={-30}
        minScale={0.1}
        maxScale={5}
        wheel={wheelConfig}
        doubleClick={doubleClickConfig}
        panning={panningConfig}
        centerOnInit={false}
        limitToBounds={false}
      >
        <ZoomControls 
          onPointerEventsToggle={handlePointerEventsToggle}
          pointerEventsEnabled={pointerEventsEnabled}
          fitRef={fitRef}
        />
        <FitController
          containerRef={containerRef}
          frameWidth={fitFrameWidth}
          fitRef={fitRef}
          refitKey={previewMode}
        />
        {autoZoomToSelected && <AutoZoomToSelected 
            selectedLayerId={selectedLayerId} 
            autoZoomToSelected={autoZoomToSelected} 
          /> }
        <TransformComponent
          wrapperStyle={wrapperStyle}
          contentStyle={contentStyle}
        >
          <div
            className={cn("relative", widthClass)}
            data-testid="transform-component"
            style={transformDivStyle}
          >
            {renderer}
          </div>
        </TransformComponent>
      </TransformWrapper>
      {Array.isArray(layers) && layers.length === 0 && (
        <div
          data-testid="canvas-empty-state"
          className="pointer-events-none absolute inset-0 z-[999] flex items-center justify-center"
        >
          <div className="max-w-xs rounded-xl border border-dashed bg-background/90 p-6 text-center shadow-sm">
            <h3 className="text-base font-semibold">This page is empty</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Pick a component or block from the <strong>Add</strong> tab, drag it onto the canvas,
              or press <kbd className="rounded border bg-muted px-1 text-xs">⌘K</kbd> to search.
            </p>
          </div>
        </div>
      )}
      <div className="pointer-events-none absolute top-3 left-0 right-0 z-[1000] flex justify-center">
        <CanvasToolbar className="pointer-events-auto" />
      </div>
      <div className="pointer-events-none absolute bottom-4 left-16 right-44 z-[1000] flex justify-center">
        <CanvasBreadcrumb className="pointer-events-auto" />
      </div>
      <AddComponentsPopover parentLayerId={selectedPageId} enableDragToCanvas>
        <Button
          variant="secondary"
          size="icon"
          className="absolute bottom-4 left-4 size-14 md:size-10 flex items-center rounded-full bg-secondary shadow-lg z-[1000] [&_svg]:size-7 [&_svg]:md:size-4"
        >
          <Plus className="text-secondary-foreground" />
        </Button>
      </AddComponentsPopover>
    </div>
  );
};

/* istanbul ignore next */

// Auto-zoom to selected element component
const AutoZoomToSelected: React.FC<{
  selectedLayerId: string | null;
  autoZoomToSelected: boolean;
}> = ({ selectedLayerId, autoZoomToSelected }) => {
  const { zoomToElement } = useControls();
  const previousSelectedLayerIdRef = useRef<string | null>(null);

  // Zoom to selected element when selection changes
  useEffect(() => {
    if (!selectedLayerId || !zoomToElement || !autoZoomToSelected) return;

    // Only zoom if the selected element is different from the previous one
    if (previousSelectedLayerIdRef.current === selectedLayerId) return;

    // Update the previous selected layer ID
    previousSelectedLayerIdRef.current = selectedLayerId;

    // Small delay to ensure DOM is updated after selection change
    const timeoutId = setTimeout(() => {
      // Try to find the selected element by data attribute or ID
      const selectedElement =
        document.querySelector(`[data-layer-id="${selectedLayerId}"]`) ||
        document.getElementById(`layer-${selectedLayerId}`);

      if (selectedElement) {
        zoomToElement(selectedElement as HTMLElement, undefined, 300); // 1.5x scale, 300ms animation
      }
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [selectedLayerId, zoomToElement, autoZoomToSelected]);

  return null; // This component doesn't render anything
};


