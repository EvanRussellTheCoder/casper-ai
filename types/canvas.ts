import type { Edge, Node } from "@xyflow/react";

/**
 * Node fill / text color pairs for the dark canvas (`context/ui-context.md`).
 * The first entry is the default.
 */
export const NODE_COLORS = [
  { fill: "#1F1F1F", text: "#EDEDED" }, // neutral (default)
  { fill: "#10233D", text: "#52A8FF" }, // blue
  { fill: "#2E1938", text: "#BF7AF0" }, // purple
  { fill: "#331B00", text: "#FF990A" }, // orange
  { fill: "#3C1618", text: "#FF6166" }, // red
  { fill: "#3A1726", text: "#F75F8F" }, // pink
  { fill: "#0F2E18", text: "#62C073" }, // green
  { fill: "#062822", text: "#0AC7B4" }, // teal
] as const;

export type NodeColor = (typeof NODE_COLORS)[number];

export const DEFAULT_NODE_COLOR: NodeColor = NODE_COLORS[0];

export const NODE_SHAPES = [
  "rectangle",
  "diamond",
  "circle",
  "pill",
  "cylinder",
  "hexagon",
] as const;

export type NodeShape = (typeof NODE_SHAPES)[number];

export const DEFAULT_NODE_SHAPE: NodeShape = "rectangle";

export interface NodeSize {
  width: number;
  height: number;
}

/**
 * Size a node gets when it is dropped from the shape panel. Rectangles are
 * wider than tall, circles are square, diamonds are larger so labels fit.
 */
export const DEFAULT_NODE_SIZES: Record<NodeShape, NodeSize> = {
  rectangle: { width: 160, height: 80 },
  diamond: { width: 140, height: 140 },
  circle: { width: 100, height: 100 },
  pill: { width: 160, height: 60 },
  cylinder: { width: 120, height: 100 },
  hexagon: { width: 150, height: 100 },
};

/** Smallest size a node can be resized to, for every shape. */
export const MIN_NODE_SIZE: NodeSize = { width: 60, height: 40 };

/** React Flow `type` keys for the app's custom node and edge. */
export const CANVAS_NODE_TYPE = "canvasNode";
export const CANVAS_EDGE_TYPE = "canvasEdge";

/** Data stored on every canvas node (synced through Liveblocks Storage). */
export type CanvasNodeData = {
  label: string;
  /** Node fill color (hex); its text color comes from `NODE_COLORS`. */
  color: NodeColor["fill"];
  shape: NodeShape;
};

export type CanvasNode = Node<CanvasNodeData, typeof CANVAS_NODE_TYPE>;

/** Data stored on every canvas edge (synced through Liveblocks Storage). */
export type CanvasEdgeData = {
  /** Inline label shown at the edge's midpoint; empty or missing = none. */
  label?: string;
};

export type CanvasEdge = Edge<CanvasEdgeData, typeof CANVAS_EDGE_TYPE>;

/** Default edge stroke color (`context/ui-context.md`). */
export const EDGE_COLOR = "#f8fafc";
