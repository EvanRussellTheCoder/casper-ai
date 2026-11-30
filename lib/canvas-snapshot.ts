import type { CanvasEdge, CanvasNode } from "@/types/canvas";

/** The persisted canvas: what is written to and read from Vercel Blob. */
export interface CanvasSnapshot {
  nodes: CanvasNode[];
  edges: CanvasEdge[];
}

/** Largest canvas JSON the save route accepts (bytes). */
export const MAX_CANVAS_BYTES = 5 * 1024 * 1024;

/**
 * Per-user UI state React Flow keeps on nodes/edges. Liveblocks does not sync
 * these either, so they are not part of the diagram and are never saved
 * (otherwise selecting a node would count as a change).
 */
const LOCAL_NODE_KEYS = ["selected", "dragging", "measured", "resizing"];
const LOCAL_EDGE_KEYS = ["selected"];

function omitKeys<T extends object>(item: T, keys: string[]): T {
  const copy = { ...item } as Record<string, unknown>;
  for (const key of keys) delete copy[key];
  return copy as T;
}

/** Strips local UI state so the snapshot holds only the shared diagram. */
export function toCanvasSnapshot(
  nodes: CanvasNode[],
  edges: CanvasEdge[],
): CanvasSnapshot {
  return {
    nodes: nodes.map((node) => omitKeys(node, LOCAL_NODE_KEYS)),
    edges: edges.map((edge) => omitKeys(edge, LOCAL_EDGE_KEYS)),
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNode(value: unknown): value is CanvasNode {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    isObject(value.position) &&
    typeof value.position.x === "number" &&
    typeof value.position.y === "number" &&
    isObject(value.data)
  );
}

function isEdge(value: unknown): value is CanvasEdge {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    typeof value.source === "string" &&
    typeof value.target === "string"
  );
}

/**
 * Validates an unknown value (request body or stored blob) as a canvas
 * snapshot. Returns `null` unless it is `{ nodes: Node[], edges: Edge[] }`
 * with the fields React Flow needs; local UI state is stripped.
 */
export function parseCanvasSnapshot(value: unknown): CanvasSnapshot | null {
  if (!isObject(value)) return null;
  const { nodes, edges } = value;
  if (!Array.isArray(nodes) || !Array.isArray(edges)) return null;
  if (!nodes.every(isNode) || !edges.every(isEdge)) return null;
  return toCanvasSnapshot(nodes, edges);
}
