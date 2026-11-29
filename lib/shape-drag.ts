import {
  DEFAULT_NODE_SIZES,
  NODE_SHAPES,
  type NodeShape,
  type NodeSize,
} from "@/types/canvas";

/** `DataTransfer` type used for shapes dragged from the shape panel. */
export const SHAPE_DRAG_MIME = "application/x-casper-shape";

export interface ShapeDragPayload {
  shape: NodeShape;
  size: NodeSize;
}

export function createShapeDragPayload(shape: NodeShape): ShapeDragPayload {
  return { shape, size: { ...DEFAULT_NODE_SIZES[shape] } };
}

function isNodeShape(value: unknown): value is NodeShape {
  return (
    typeof value === "string" &&
    (NODE_SHAPES as readonly string[]).includes(value)
  );
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

/**
 * Parses a drag payload read from `DataTransfer`. Returns `null` for anything
 * that isn't a valid shape payload (e.g. text or files dragged from outside).
 */
export function parseShapeDragPayload(raw: string): ShapeDragPayload | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof value !== "object" || value === null) return null;

  const { shape, size } = value as { shape?: unknown; size?: unknown };
  if (!isNodeShape(shape)) return null;
  if (typeof size !== "object" || size === null) return null;

  const { width, height } = size as { width?: unknown; height?: unknown };
  if (!isPositiveNumber(width) || !isPositiveNumber(height)) return null;

  return { shape, size: { width, height } };
}
