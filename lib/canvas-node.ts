import type { XYPosition } from "@xyflow/react";

import {
  CANVAS_NODE_TYPE,
  DEFAULT_NODE_COLOR,
  NODE_COLORS,
  type CanvasNode,
  type NodeShape,
  type NodeSize,
} from "@/types/canvas";

/** The palette pair for a node fill; unknown fills fall back to the default. */
export function getNodeColor(fill: string) {
  return NODE_COLORS.find((color) => color.fill === fill) ?? DEFAULT_NODE_COLOR;
}

let nodeCounter = 0;

/** Node ID from the shape name, a timestamp, and a per-session counter. */
export function generateNodeId(shape: NodeShape): string {
  nodeCounter += 1;
  return `${shape}-${Date.now()}-${nodeCounter}`;
}

/** A new, empty-label canvas node with the default color. */
export function createCanvasNode(
  shape: NodeShape,
  size: NodeSize,
  position: XYPosition,
): CanvasNode {
  return {
    id: generateNodeId(shape),
    type: CANVAS_NODE_TYPE,
    position,
    width: size.width,
    height: size.height,
    data: { label: "", color: DEFAULT_NODE_COLOR.fill, shape },
  };
}
