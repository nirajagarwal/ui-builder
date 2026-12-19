"use client"

import { useMemo } from "react";
import UIBuilder, { defaultConfigTabsContent, getDefaultPanelConfigValues } from "@/components/ui/ui-builder";
import { complexComponentDefinitions } from "@/lib/ui-builder/registry/complex-component-definitions";
import { primitiveComponentDefinitions } from "@/lib/ui-builder/registry/primitive-component-definitions";
import { shadcnComponentDefinitions } from "@/lib/ui-builder/registry/shadcn-component-definitions";
import { blockDefinitions } from "@/lib/ui-builder/registry/block-definitions";
import { buildSamplePage } from "./sample-page";


export const BuilderWithPages = ({fixedPages = false}: {fixedPages?: boolean}) => {
  const initialLayers = useMemo(() => buildSamplePage(), []);
  return <UIBuilder 
    initialLayers={initialLayers}
    componentRegistry={{
        ...complexComponentDefinitions,
        ...primitiveComponentDefinitions,
        ...shadcnComponentDefinitions,
    }}
    blocks={blockDefinitions}
    allowPagesCreation={!fixedPages}
    allowPagesDeletion={!fixedPages}
    persistLayerStore={false}
    panelConfig={getDefaultPanelConfigValues(defaultConfigTabsContent())}
    />;
};