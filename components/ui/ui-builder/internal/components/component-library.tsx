"use client";
import React, { useCallback, useMemo, useState } from "react";
import { Search, GripVertical, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useLayerStore } from "@/lib/ui-builder/store/layer-store";
import { useEditorStore } from "@/lib/ui-builder/store/editor-store";
import { getInsertTarget } from "@/lib/ui-builder/utils/insert-target";
import { getLayerIconKind } from "@/lib/ui-builder/utils/layer-label";
import { DraggableNewComponent } from "@/components/ui/ui-builder/internal/dnd/draggable-new-component";
import {
  cloneLayerWithNewIds,
  formatCategoryName,
} from "@/components/ui/ui-builder/internal/components/add-component-popover";
import type { BlockDefinition } from "@/components/ui/ui-builder/types";

interface LibraryItem {
  name: string;
  category: string;
}

/**
 * Always-visible component library. Items can be dragged onto the canvas or
 * clicked to insert at the current selection (inside a container, otherwise after it).
 */
export const ComponentLibrary: React.FC<{ className?: string }> = ({ className }) => {
  const [query, setQuery] = useState("");
  const registry = useEditorStore((s) => s.registry);
  const getFilteredRegistry = useEditorStore((s) => s.getFilteredRegistry);
  const blocks = useEditorStore((s) => s.blocks);
  const { pages, selectedLayerId, selectedPageId, findLayerById, addComponentLayer, addLayerDirect } =
    useLayerStore();

  const activePageType = useMemo(
    () => findLayerById(selectedPageId)?.pageType,
    [findLayerById, selectedPageId]
  );

  const filteredRegistry = useMemo(
    () => getFilteredRegistry(activePageType),
    // registry changes should recompute (getFilteredRegistry is a stable reference)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [getFilteredRegistry, activePageType, registry]
  );

  const target = useMemo(
    () => getInsertTarget(pages, selectedLayerId, selectedPageId, registry, findLayerById),
    [pages, selectedLayerId, selectedPageId, registry, findLayerById]
  );

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const groups: Record<string, LibraryItem[]> = {};
    for (const name of Object.keys(filteredRegistry)) {
      const def = filteredRegistry[name];
      // Child-only components are only offered under a valid parent
      if (def?.childOf && !(target && def.childOf.includes(target.parentType))) continue;
      if (q && !name.toLowerCase().includes(q)) continue;
      const root = def?.from?.split("/").slice(0, -1).join("/") || "other";
      const label = formatCategoryName(root) || "Other";
      (groups[label] ??= []).push({ name, category: label });
    }
    return groups;
  }, [filteredRegistry, query, target]);

  const filteredBlocks = useMemo(() => {
    if (!blocks) return [] as BlockDefinition[];
    const q = query.trim().toLowerCase();
    return Object.values(blocks).filter(
      (b) => !q || b.name.toLowerCase().includes(q) || b.category.toLowerCase().includes(q)
    );
  }, [blocks, query]);

  const handleAdd = useCallback(
    (name: string) => {
      if (!target) return;
      addComponentLayer(name, target.parentId, target.position);
    },
    [addComponentLayer, target]
  );

  const handleAddBlock = useCallback(
    (block: BlockDefinition) => {
      if (!target) return;
      addLayerDirect(cloneLayerWithNewIds(block.template), target.parentId, target.position);
    },
    [addLayerDirect, target]
  );

  const groupNames = Object.keys(grouped);
  const empty = groupNames.length === 0 && filteredBlocks.length === 0;

  return (
    <div className={cn("flex h-full flex-col", className)} data-testid="component-library">
      <div className="relative px-4 pb-2">
        <Search className="pointer-events-none absolute left-7 top-2.5 size-4 text-muted-foreground" aria-hidden />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search components…"
          aria-label="Search components"
          className="pl-8"
        />
      </div>
      <p className="px-4 pb-2 text-xs text-muted-foreground">
        Drag onto the canvas, or click to add after the selection.
      </p>
      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {filteredBlocks.length > 0 && (
          <section className="mb-3">
            <h4 className="px-2 py-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Blocks
            </h4>
            {filteredBlocks.map((block) => (
              <BlockRow key={block.name} block={block} onAdd={handleAddBlock} />
            ))}
          </section>
        )}
        {groupNames.map((group) => (
          <section key={group} className="mb-3">
            <h4 className="px-2 py-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {group}
            </h4>
            {grouped[group]!.map((item) => (
              <ComponentRow key={item.name} name={item.name} onAdd={handleAdd} />
            ))}
          </section>
        ))}
        {empty && <p className="px-4 py-6 text-sm text-muted-foreground">No components found</p>}
      </div>
    </div>
  );
};

const ComponentRow = React.memo(function ComponentRow({
  name,
  onAdd,
}: {
  name: string;
  onAdd: (name: string) => void;
}) {
  const handleClick = useCallback(() => onAdd(name), [onAdd, name]);
  const kind = getLayerIconKind(name);
  return (
    <DraggableNewComponent componentType={name} className="rounded hover:bg-muted">
      <button
        type="button"
        onClick={handleClick}
        data-testid={`library-item-${name}`}
        data-icon-kind={kind}
        className="group flex w-full items-center justify-between gap-2 px-1 py-1.5 text-left text-sm"
      >
        <span className="truncate">{name}</span>
        <Plus className="size-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-60" aria-hidden />
      </button>
    </DraggableNewComponent>
  );
});

const BlockRow = React.memo(function BlockRow({
  block,
  onAdd,
}: {
  block: BlockDefinition;
  onAdd: (block: BlockDefinition) => void;
}) {
  const handleClick = useCallback(() => onAdd(block), [onAdd, block]);
  return (
    <button
      type="button"
      onClick={handleClick}
      data-testid={`library-block-${block.name}`}
      className="group flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm hover:bg-muted"
    >
      <GripVertical className="size-4 shrink-0 opacity-0" aria-hidden />
      <span className="truncate">{block.name}</span>
      <span className="ml-auto text-xs text-muted-foreground">{block.category}</span>
    </button>
  );
});
