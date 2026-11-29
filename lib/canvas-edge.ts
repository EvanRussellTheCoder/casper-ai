import { MarkerType, type DefaultEdgeOptions } from "@xyflow/react";

import { CANVAS_EDGE_TYPE, EDGE_COLOR } from "@/types/canvas";

/**
 * Props every canvas edge carries: the custom renderer, a thin light stroke
 * with rounded ends, and a closed arrowhead at the target. They are stored
 * on the edge in Liveblocks, so edges created outside `onConnect` (e.g. from
 * a starter template) must include them too.
 */
export const DEFAULT_EDGE_OPTIONS = {
  type: CANVAS_EDGE_TYPE,
  markerEnd: {
    type: MarkerType.ArrowClosed,
    color: EDGE_COLOR,
    width: 16,
    height: 16,
  },
  style: {
    stroke: EDGE_COLOR,
    strokeWidth: 1.5,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  },
} as const satisfies DefaultEdgeOptions;

let edgeCounter = 0;

/** Edge ID from a timestamp and a per-session counter. */
export function generateEdgeId(): string {
  edgeCounter += 1;
  return `edge-${Date.now()}-${edgeCounter}`;
}
