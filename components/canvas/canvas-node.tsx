"use client";

import type { CSSProperties } from "react";
import type { NodeProps } from "@xyflow/react";

import { getNodeColor } from "@/lib/canvas-node";
import {
  DEFAULT_NODE_SIZES,
  type CanvasNode as CanvasNodeType,
  type NodeShape,
} from "@/types/canvas";

/** Stroke width of the shape outline, in px. */
const STROKE_WIDTH = 1.5;
/** Inset so the stroke isn't clipped by the SVG viewport. */
const INSET = STROKE_WIDTH / 2;

/**
 * Padding (as % of node size) that keeps the label inside the visible
 * area of shapes that don't fill their bounding box.
 */
const LABEL_INSETS: Record<NodeShape, CSSProperties> = {
  rectangle: { padding: "0 12px" },
  diamond: { padding: "25%" },
  circle: { padding: "15%" },
  pill: { padding: "0 24px" },
  cylinder: { padding: "22% 12px 8%" },
  hexagon: { padding: "0 22%" },
};

interface ShapeProps {
  shape: NodeShape;
  width: number;
  height: number;
  fill: string;
  stroke: string;
}

/** SVG outline for a node shape, sized to the node's exact pixel box. */
function ShapeOutline({ shape, width: w, height: h, fill, stroke }: ShapeProps) {
  const i = INSET;
  const paint = {
    fill,
    stroke,
    strokeWidth: STROKE_WIDTH,
    strokeLinejoin: "round" as const,
  };

  switch (shape) {
    case "rectangle":
      return (
        <rect x={i} y={i} width={w - 2 * i} height={h - 2 * i} rx={8} {...paint} />
      );
    case "diamond":
      return (
        <polygon
          points={`${w / 2},${i} ${w - i},${h / 2} ${w / 2},${h - i} ${i},${h / 2}`}
          {...paint}
        />
      );
    case "circle":
      return (
        <ellipse cx={w / 2} cy={h / 2} rx={w / 2 - i} ry={h / 2 - i} {...paint} />
      );
    case "pill":
      return (
        <rect
          x={i}
          y={i}
          width={w - 2 * i}
          height={h - 2 * i}
          rx={(Math.min(w, h) - 2 * i) / 2}
          {...paint}
        />
      );
    case "cylinder": {
      const rx = w / 2 - i;
      const ry = Math.min(h * 0.12, rx);
      const top = i + ry;
      const bottom = h - i - ry;
      return (
        <>
          {/* Body: left side, front-bottom arc, right side, back-top arc. */}
          <path
            d={`M ${i},${top} L ${i},${bottom} A ${rx},${ry} 0 0 0 ${w - i},${bottom} L ${w - i},${top} A ${rx},${ry} 0 0 0 ${i},${top} Z`}
            {...paint}
          />
          {/* Front rim of the top face. */}
          <path
            d={`M ${i},${top} A ${rx},${ry} 0 0 0 ${w - i},${top}`}
            {...paint}
            fill="none"
          />
        </>
      );
    }
    case "hexagon": {
      const q = Math.min(w * 0.22, h / 2);
      return (
        <polygon
          points={`${q},${i} ${w - q},${i} ${w - i},${h / 2} ${w - q},${h - i} ${q},${h - i} ${i},${h / 2}`}
          {...paint}
        />
      );
    }
  }
}

/**
 * Renderer for `canvasNode`: draws the node's shape as an SVG outline sized
 * to the node, with the label centered inside the shape's visible area.
 */
export function CanvasNode({
  data,
  selected,
  width,
  height,
}: NodeProps<CanvasNodeType>) {
  const color = getNodeColor(data.color);
  const fallback = DEFAULT_NODE_SIZES[data.shape] ?? DEFAULT_NODE_SIZES.rectangle;
  const w = width ?? fallback.width;
  const h = height ?? fallback.height;

  return (
    <div
      data-shape={data.shape}
      className="relative text-sm"
      style={{ width: w, height: h, color: color.text }}
    >
      <svg
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        className="absolute inset-0 overflow-visible"
        aria-hidden
      >
        <ShapeOutline
          shape={data.shape}
          width={w}
          height={h}
          fill={color.fill}
          stroke={selected ? "var(--color-brand)" : "var(--border-subtle)"}
        />
      </svg>
      <div
        className="absolute inset-0 flex items-center justify-center text-center"
        style={LABEL_INSETS[data.shape]}
      >
        <span className="line-clamp-3 break-words">{data.label}</span>
      </div>
    </div>
  );
}
