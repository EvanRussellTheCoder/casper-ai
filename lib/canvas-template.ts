import { getNodesBounds, type XYPosition } from "@xyflow/react";

import { generateEdgeId } from "@/lib/canvas-edge";
import { generateNodeId } from "@/lib/canvas-node";
import type { CanvasEdge, CanvasNode } from "@/types/canvas";

/** Horizontal gap between the existing diagram and an imported template. */
const IMPORT_GAP = 160;

/**
 * Where to put the top-left of an imported template: to the right of the
 * existing nodes (top-aligned with them), or the origin on an empty canvas.
 */
export function getImportOrigin(existing: CanvasNode[]): XYPosition {
  if (existing.length === 0) return { x: 0, y: 0 };
  const bounds = getNodesBounds(existing);
  return { x: bounds.x + bounds.width + IMPORT_GAP, y: bounds.y };
}

/**
 * Copies template nodes and edges for the canvas: fresh node/edge IDs (so
 * importing twice doesn't collide), edges remapped to the new node IDs, and
 * positions shifted so the template's top-left lands on `origin`.
 */
export function instantiateTemplate(
  nodes: CanvasNode[],
  edges: CanvasEdge[],
  origin: XYPosition,
): { nodes: CanvasNode[]; edges: CanvasEdge[] } {
  const minX = Math.min(...nodes.map((node) => node.position.x));
  const minY = Math.min(...nodes.map((node) => node.position.y));
  const idMap = new Map<string, string>();

  const newNodes = nodes.map((node) => {
    const id = generateNodeId(node.data.shape);
    idMap.set(node.id, id);
    return {
      ...node,
      id,
      data: { ...node.data },
      position: {
        x: node.position.x - minX + origin.x,
        y: node.position.y - minY + origin.y,
      },
    };
  });

  const newEdges = edges.flatMap((edge) => {
    const source = idMap.get(edge.source);
    const target = idMap.get(edge.target);
    if (!source || !target) return [];
    return [
      { ...edge, id: generateEdgeId(), source, target, data: { ...edge.data } },
    ];
  });

  return { nodes: newNodes, edges: newEdges };
}
