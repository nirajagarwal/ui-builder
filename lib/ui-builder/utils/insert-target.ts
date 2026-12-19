import type { ComponentLayer, ComponentRegistry } from "@/components/ui/ui-builder/types";
import { canComponentAcceptChildren } from "@/lib/ui-builder/store/schema-utils";
import { findAllParentLayersRecursive, hasLayerChildren } from "@/lib/ui-builder/store/layer-utils";

export interface InsertTarget {
  parentId: string;
  /** Index to insert at; undefined appends to the end. */
  position?: number;
  parentType: string;
}

/**
 * Decides where a click-to-add component should land:
 * - selected layer accepts children → append inside it
 * - otherwise → insert right after the selected layer in its parent
 * - nothing usable selected → append to the page
 */
export function getInsertTarget(
  pages: ComponentLayer[],
  selectedLayerId: string | null,
  selectedPageId: string,
  registry: ComponentRegistry,
  findLayerById: (id: string | null) => ComponentLayer | undefined
): InsertTarget | null {
  const page = findLayerById(selectedPageId);
  const pageTarget: InsertTarget | null = page
    ? { parentId: page.id, parentType: page.type }
    : null;

  const selected = selectedLayerId ? findLayerById(selectedLayerId) : undefined;
  if (!selected) return pageTarget;

  const def = registry[selected.type];
  if (selected.id === selectedPageId || (def && canComponentAcceptChildren(def.schema))) {
    return { parentId: selected.id, parentType: selected.type };
  }

  const parent = findAllParentLayersRecursive(pages, selected.id)[0];
  if (parent && hasLayerChildren(parent)) {
    const index = parent.children.findIndex((c) => c.id === selected.id);
    return {
      parentId: parent.id,
      parentType: parent.type,
      position: index >= 0 ? index + 1 : undefined,
    };
  }
  return pageTarget;
}
