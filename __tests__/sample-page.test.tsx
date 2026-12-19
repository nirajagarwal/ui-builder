import React from "react";
import { render } from "@testing-library/react";
import { buildSamplePage, SAMPLE_PAGE_EXCLUDED } from "../app/platform/sample-page";
import { complexComponentDefinitions } from "@/lib/ui-builder/registry/complex-component-definitions";
import { primitiveComponentDefinitions } from "@/lib/ui-builder/registry/primitive-component-definitions";
import { shadcnComponentDefinitions } from "@/lib/ui-builder/registry/shadcn-component-definitions";
import LayerRenderer from "@/components/ui/ui-builder/layer-renderer";
import type { ComponentLayer } from "@/components/ui/ui-builder/types";

const registry: Record<string, any> = {
  ...complexComponentDefinitions,
  ...primitiveComponentDefinitions,
  ...shadcnComponentDefinitions,
};

function walk(layers: ComponentLayer[], parent: ComponentLayer | null, visit: (l: ComponentLayer, parent: ComponentLayer | null) => void) {
  for (const layer of layers) {
    visit(layer, parent);
    if (Array.isArray(layer.children)) walk(layer.children, layer, visit);
  }
}

describe("sample page", () => {
  const page = buildSamplePage();

  it("only uses registered component types", () => {
    const unknown: string[] = [];
    walk(page, null, (l) => {
      if (l.id !== "1" && !registry[l.type]) unknown.push(l.type);
    });
    expect(unknown).toEqual([]);
  });

  it("respects childOf constraints", () => {
    const violations: string[] = [];
    walk(page, null, (l, parent) => {
      const childOf = registry[l.type]?.childOf as string[] | undefined;
      if (childOf && !(parent && childOf.includes(parent.type))) {
        violations.push(`${l.type} in ${parent?.type}`);
      }
    });
    expect(violations).toEqual([]);
  });

  it("has props that satisfy each component schema", () => {
    const errors: string[] = [];
    walk(page, null, (l) => {
      const schema = registry[l.type]?.schema;
      if (!schema) return;
      const result = schema.safeParse({ ...l.props, children: undefined });
      if (!result.success) errors.push(`${l.type}: ${result.error.issues.map((i: any) => i.path.join(".") + " " + i.message).join("; ")}`);
    });
    expect(errors).toEqual([]);
  });

  it("uses unique layer ids", () => {
    const ids: string[] = [];
    walk(page, null, (l) => ids.push(l.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("exercises every registered component", () => {
    const used = new Set<string>();
    walk(page, null, (l) => used.add(l.type));
    const missing = Object.keys(registry).filter((k) => !used.has(k) && !SAMPLE_PAGE_EXCLUDED.includes(k));
    expect(missing).toEqual([]);
  });

  it("builds a fresh tree on every call", () => {
    expect(buildSamplePage()).not.toBe(page);
    expect(buildSamplePage()).toEqual(page);
  });
});
