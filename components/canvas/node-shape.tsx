import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";
import type { NodeShape } from "@/types/canvas";

/** Outline width of every shape, in screen px. */
const STROKE_WIDTH = 1.5;

/** Shapes drawn with plain CSS (border + border-radius). */
const CSS_SHAPE_CLASSES = {
  rectangle: "rounded-lg",
  pill: "rounded-full",
  circle: "rounded-full",
} as const satisfies Partial<Record<NodeShape, string>>;

type CssShape = keyof typeof CSS_SHAPE_CLASSES;

function isCssShape(shape: NodeShape): shape is CssShape {
  return shape in CSS_SHAPE_CLASSES;
}

/**
 * SVG outlines drawn in a 100×100 box. The SVG stretches to the node size
 * (`preserveAspectRatio="none"`) and the stroke stays a constant width
 * (`vector-effect: non-scaling-stroke`), so shapes scale with the node.
 */
function SvgOutline({
  shape,
  fill,
  stroke,
}: {
  shape: Exclude<NodeShape, CssShape>;
  fill: string;
  stroke: string;
}) {
  const paint = {
    fill,
    stroke,
    strokeWidth: STROKE_WIDTH,
    strokeLinejoin: "round" as const,
    vectorEffect: "non-scaling-stroke" as const,
  };

  switch (shape) {
    case "diamond":
      return <polygon points="50,0 100,50 50,100 0,50" {...paint} />;
    case "hexagon":
      return <polygon points="22,0 78,0 100,50 78,100 22,100 0,50" {...paint} />;
    case "cylinder":
      return (
        <>
          {/* Body: left side, front-bottom arc, right side, back-top arc. */}
          <path
            d="M 0,12 L 0,88 A 50,12 0 0 0 100,88 L 100,12 A 50,12 0 0 0 0,12 Z"
            {...paint}
          />
          {/* Front rim of the top face. */}
          <path d="M 0,12 A 50,12 0 0 0 100,12" {...paint} fill="none" />
        </>
      );
  }
}

/**
 * Padding that keeps the label inside the visible area of shapes that don't
 * fill their bounding box.
 */
const LABEL_INSETS: Record<NodeShape, CSSProperties> = {
  rectangle: { padding: "0 12px" },
  pill: { padding: "0 24px" },
  circle: { padding: "15%" },
  diamond: { padding: "25%" },
  hexagon: { padding: "0 22%" },
  cylinder: { padding: "22% 12px 8%" },
};

interface NodeShapeViewProps {
  shape: NodeShape;
  width: number;
  height: number;
  fill: string;
  textColor: string;
  selected?: boolean;
  className?: string;
  children?: ReactNode;
}

/**
 * Draws a node's shape at the given size: rectangle, pill, and circle with
 * CSS; diamond, hexagon, and cylinder with SVG. Used by the canvas node and
 * the shape panel's drag preview.
 */
export function NodeShapeView({
  shape,
  width,
  height,
  fill,
  textColor,
  selected = false,
  className,
  children,
}: NodeShapeViewProps) {
  const stroke = selected ? "var(--color-brand)" : "var(--border-subtle)";

  return (
    <div
      data-shape={shape}
      className={cn("relative text-sm", className)}
      style={{ width, height, color: textColor }}
    >
      {isCssShape(shape) ? (
        <div
          className={cn("absolute inset-0", CSS_SHAPE_CLASSES[shape])}
          style={{
            backgroundColor: fill,
            border: `${STROKE_WIDTH}px solid ${stroke}`,
          }}
        />
      ) : (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
          aria-hidden
        >
          <SvgOutline shape={shape} fill={fill} stroke={stroke} />
        </svg>
      )}
      <div
        className="absolute inset-0 flex items-center justify-center text-center"
        style={LABEL_INSETS[shape]}
      >
        {children}
      </div>
    </div>
  );
}
