"use client";

import { useEffect } from "react";
import { useHistory } from "@liveblocks/react/suspense";
import type { EdgeChange, NodeChange, ReactFlowInstance } from "@xyflow/react";

import { useTemplateImport } from "@/components/editor/template-import-provider";
import { getImportOrigin, instantiateTemplate } from "@/lib/canvas-template";
import type { CanvasEdge, CanvasNode } from "@/types/canvas";

interface UseTemplateImporterOptions {
  reactFlow: ReactFlowInstance<CanvasNode, CanvasEdge>;
  onNodesChange: (changes: NodeChange<CanvasNode>[]) => void;
  onEdgesChange: (changes: EdgeChange<CanvasEdge>[]) => void;
}

/**
 * Registers this canvas as the target of the navbar's Templates button.
 * An import appends the template to the right of the existing diagram
 * (nothing is replaced), as one undo step, synced through Liveblocks, then
 * zooms to the imported nodes.
 */
export function useTemplateImporter({
  reactFlow,
  onNodesChange,
  onEdgesChange,
}: UseTemplateImporterOptions) {
  const { registerImporter } = useTemplateImport();
  const history = useHistory();

  useEffect(
    () =>
      registerImporter((template) => {
        const { nodes, edges } = instantiateTemplate(
          template.nodes,
          template.edges,
          getImportOrigin(reactFlow.getNodes()),
        );

        // Pausing history merges both mutations into a single undo step.
        history.pause();
        try {
          onNodesChange(nodes.map((item) => ({ type: "add", item })));
          onEdgesChange(edges.map((item) => ({ type: "add", item })));
        } finally {
          history.resume();
        }

        // Wait for React Flow to render the new nodes before fitting to them.
        requestAnimationFrame(() =>
          requestAnimationFrame(
            () =>
              void reactFlow.fitView({
                nodes: nodes.map(({ id }) => ({ id })),
                maxZoom: 1,
                duration: 300,
              }),
          ),
        );
      }),
    [registerImporter, history, reactFlow, onNodesChange, onEdgesChange],
  );
}
