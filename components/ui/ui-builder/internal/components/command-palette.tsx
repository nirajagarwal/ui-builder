"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useStore } from "zustand";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLayerStore } from "@/lib/ui-builder/store/layer-store";
import { useEditorStore } from "@/lib/ui-builder/store/editor-store";
import { useGlobalLayerActions } from "@/lib/ui-builder/hooks/use-layer-actions";
import { getInsertTarget } from "@/lib/ui-builder/utils/insert-target";
import { getLayerPath } from "@/components/ui/ui-builder/internal/components/canvas-breadcrumb";
import { SHORTCUTS } from "@/lib/ui-builder/shortcuts/shortcut-registry";

type PreviewMode = "mobile" | "tablet" | "desktop" | "responsive";

const VIEW_MODES: { mode: PreviewMode; label: string }[] = [
  { mode: "desktop", label: "Desktop (1440)" },
  { mode: "tablet", label: "Tablet (768)" },
  { mode: "mobile", label: "Mobile (390)" },
  { mode: "responsive", label: "Responsive (resizable)" },
];

/** Extra shortcuts that are not part of the edit registry. */
export const EXTRA_SHORTCUTS: { label: string; keys: string }[] = [
  { label: "Command palette", keys: "⌘K" },
  { label: "Select parent layer", keys: "Esc" },
  { label: "Show keyboard shortcuts", keys: "?" },
];

function isEditable(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
}

/**
 * Cmd/Ctrl+K command palette (insert components, edit, view) and `?` shortcuts cheat sheet.
 */
export const CommandPalette: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const { pages, selectedLayerId, selectedPageId, findLayerById, addComponentLayer, selectLayer } =
    useLayerStore();
  const registry = useEditorStore((s) => s.registry);
  const getFilteredRegistry = useEditorStore((s) => s.getFilteredRegistry);
  const setPreviewMode = useEditorStore((s) => s.setPreviewMode);
  const showLeftPanel = useEditorStore((s) => s.showLeftPanel);
  const showRightPanel = useEditorStore((s) => s.showRightPanel);
  const setShowLeftPanel = useEditorStore((s) => s.setShowLeftPanel);
  const setShowRightPanel = useEditorStore((s) => s.setShowRightPanel);
  const incrementRevision = useEditorStore((s) => s.incrementRevision);
  const { handleDuplicate, handleDelete, canDuplicate, canDelete } = useGlobalLayerActions();
  const temporal = useLayerStore.temporal;
  const canUndo = useStore(temporal, (s) => s.pastStates.length > 0);
  const canRedo = useStore(temporal, (s) => s.futureStates.length > 0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "?" && !isEditable(e.target) && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setHelpOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const run = useCallback((fn: () => void) => {
    setOpen(false);
    // Let the dialog close before mutating so focus is restored first
    setTimeout(fn, 0);
  }, []);

  const target = useMemo(
    () => getInsertTarget(pages, selectedLayerId, selectedPageId, registry, findLayerById),
    [pages, selectedLayerId, selectedPageId, registry, findLayerById]
  );

  const insertable = useMemo(() => {
    const page = findLayerById(selectedPageId);
    const reg = getFilteredRegistry(page?.pageType);
    return Object.keys(reg).filter((name) => {
      const def = reg[name];
      return !def?.childOf || (target && def.childOf.includes(target.parentType));
    });
  }, [findLayerById, selectedPageId, getFilteredRegistry, target]);

  const path = useMemo(
    () => getLayerPath(pages, selectedLayerId, findLayerById),
    [pages, selectedLayerId, findLayerById]
  );

  const insert = useCallback(
    (name: string) => {
      if (target) addComponentLayer(name, target.parentId, target.position);
    },
    [target, addComponentLayer]
  );

  const undo = useCallback(() => {
    temporal.getState().undo();
    incrementRevision();
  }, [temporal, incrementRevision]);
  const redo = useCallback(() => {
    temporal.getState().redo();
    incrementRevision();
  }, [temporal, incrementRevision]);

  const selectParent = useCallback(() => {
    if (path.length > 1) selectLayer(path[path.length - 2]!.id);
  }, [path, selectLayer]);

  return (
    <>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <DialogDescription className="sr-only">
          Search commands and components, then press Enter to run.
        </DialogDescription>
        <CommandInput placeholder="Type a command or search components…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Edit">
            {canUndo && (
              <CommandItem onSelect={() => run(undo)}>
                Undo <CommandShortcut>{SHORTCUTS.undo.shortcutDisplay}</CommandShortcut>
              </CommandItem>
            )}
            {canRedo && (
              <CommandItem onSelect={() => run(redo)}>
                Redo <CommandShortcut>{SHORTCUTS.redo.shortcutDisplay}</CommandShortcut>
              </CommandItem>
            )}
            {selectedLayerId && canDuplicate && (
              <CommandItem onSelect={() => run(handleDuplicate)}>
                Duplicate selection <CommandShortcut>{SHORTCUTS.duplicate.shortcutDisplay}</CommandShortcut>
              </CommandItem>
            )}
            {selectedLayerId && canDelete && (
              <CommandItem onSelect={() => run(handleDelete)}>
                Delete selection <CommandShortcut>{SHORTCUTS.delete.shortcutDisplay}</CommandShortcut>
              </CommandItem>
            )}
            {path.length > 1 && (
              <CommandItem onSelect={() => run(selectParent)}>
                Select parent <CommandShortcut>Esc</CommandShortcut>
              </CommandItem>
            )}
          </CommandGroup>
          <CommandGroup heading="View">
            {VIEW_MODES.map(({ mode, label }) => (
              <CommandItem key={mode} onSelect={() => run(() => setPreviewMode(mode))}>
                {label}
              </CommandItem>
            ))}
            <CommandItem onSelect={() => run(() => setShowLeftPanel(!showLeftPanel))}>
              {showLeftPanel ? "Hide" : "Show"} left panel
            </CommandItem>
            <CommandItem onSelect={() => run(() => setShowRightPanel(!showRightPanel))}>
              {showRightPanel ? "Hide" : "Show"} right panel
            </CommandItem>
            <CommandItem onSelect={() => run(() => setHelpOpen(true))}>
              Keyboard shortcuts <CommandShortcut>?</CommandShortcut>
            </CommandItem>
          </CommandGroup>
          <CommandGroup heading="Insert component">
            {insertable.map((name) => (
              <CommandItem key={name} value={`insert ${name}`} onSelect={() => run(() => insert(name))}>
                {name}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="max-w-md" data-testid="shortcuts-dialog">
          <DialogHeader>
            <DialogTitle>Keyboard shortcuts</DialogTitle>
            <DialogDescription>Speed up editing with these shortcuts.</DialogDescription>
          </DialogHeader>
          <ul className="divide-y text-sm">
            {[
              ...Object.values(SHORTCUTS).map((s) => ({ label: s.label, keys: s.shortcutDisplay })),
              ...EXTRA_SHORTCUTS,
            ].map((row) => (
              <li key={row.label} className="flex items-center justify-between py-2">
                <span>{row.label}</span>
                <kbd className="rounded border bg-muted px-1.5 py-0.5 text-xs">{row.keys}</kbd>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  );
};
