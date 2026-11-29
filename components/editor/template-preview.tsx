import { getNodeColor } from "@/lib/canvas-node";
import {
  DEFAULT_NODE_SIZES,
  EDGE_COLOR,
  type CanvasEdge,
  type CanvasNode,
  type NodeShape,
} from "@/types/canvas";

/** Fixed preview viewport, in SVG units (the SVG scales to its container width). */
const PREVIEW_WIDTH = 320;
const PREVIEW_HEIGHT = 180;
const PREVIEW_PADDING = 16;

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

function nodeBox(node: CanvasNode): Box {
  const fallback = DEFAULT_NODE_SIZES[node.data.shape];
  return {
    x: node.position.x,
    y: node.position.y,
    width: node.width ?? fallback.width,
    height: node.height ?? fallback.height,
  };
}

/**
 * Scale and offset that fit every node box into the viewport (minus
 * padding), centered. Returns a function mapping a flow box to preview space.
 */
function fitToViewport(boxes: Box[]): (box: Box) => Box {
  if (boxes.length === 0) return (box) => box;

  const minX = Math.min(...boxes.map((b) => b.x));
  const minY = Math.min(...boxes.map((b) => b.y));
  const maxX = Math.max(...boxes.map((b) => b.x + b.width));
  const maxY = Math.max(...boxes.map((b) => b.y + b.height));
  const boundsWidth = Math.max(maxX - minX, 1);
  const boundsHeight = Math.max(maxY - minY, 1);

  const scale = Math.min(
    (PREVIEW_WIDTH - PREVIEW_PADDING * 2) / boundsWidth,
    (PREVIEW_HEIGHT - PREVIEW_PADDING * 2) / boundsHeight,
  );
  const offsetX = (PREVIEW_WIDTH - boundsWidth * scale) / 2;
  const offsetY = (PREVIEW_HEIGHT - boundsHeight * scale) / 2;

  return (box) => ({
    x: (box.x - minX) * scale + offsetX,
    y: (box.y - minY) * scale + offsetY,
    width: box.width * scale,
    height: box.height * scale,
  });
}

/** One node outline in preview space, matching `NodeShapeView`'s shapes. */
function PreviewShape({
  shape,
  box,
  fill,
  stroke,
}: {
  shape: NodeShape;
  box: Box;
  fill: string;
  stroke: string;
}) {
  const { x, y, width: w, height: h } = box;
  const paint = { fill, stroke, strokeWidth: 1, strokeLinejoin: "round" as const };

  switch (shape) {
    case "rectangle":
      return <rect x={x} y={y} width={w} height={h} rx={3} {...paint} />;
    case "pill":
      return <rect x={x} y={y} width={w} height={h} rx={h / 2} {...paint} />;
    case "circle":
      return (
        <ellipse cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} {...paint} />
      );
    case "diamond":
      return (
        <polygon
          points={`${x + w / 2},${y} ${x + w},${y + h / 2} ${x + w / 2},${y + h} ${x},${y + h / 2}`}
          {...paint}
        />
      );
    case "hexagon": {
      const inset = w * 0.22;
      return (
        <polygon
          points={`${x + inset},${y} ${x + w - inset},${y} ${x + w},${y + h / 2} ${x + w - inset},${y + h} ${x + inset},${y + h} ${x},${y + h / 2}`}
          {...paint}
        />
      );
    }
    case "cylinder": {
      const rx = w / 2;
      const ry = h * 0.12;
      const top = y + ry;
      const bottom = y + h - ry;
      return (
        <>
          <path
            d={`M ${x},${top} L ${x},${bottom} A ${rx},${ry} 0 0 0 ${x + w},${bottom} L ${x + w},${top} A ${rx},${ry} 0 0 0 ${x},${top} Z`}
            {...paint}
          />
          <path
            d={`M ${x},${top} A ${rx},${ry} 0 0 0 ${x + w},${top}`}
            {...paint}
            fill="none"
          />
        </>
      );
    }
  }
}

interface TemplatePreviewProps {
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  className?: string;
}

/**
 * Lightweight static drawing of a template (no React Flow instance): bounds
 * come from node positions and sizes, edges are straight lines between node
 * centers, and nodes use their shape and palette colors.
 */
export function TemplatePreview({ nodes, edges, className }: TemplatePreviewProps) {
  const toPreview = fitToViewport(nodes.map(nodeBox));
  const boxes = new Map(nodes.map((node) => [node.id, toPreview(nodeBox(node))]));

  return (
    <svg
      viewBox={`0 0 ${PREVIEW_WIDTH} ${PREVIEW_HEIGHT}`}
      className={className}
      aria-hidden
    >
      {edges.map((edge) => {
        const source = boxes.get(edge.source);
        const target = boxes.get(edge.target);
        if (!source || !target) return null;
        return (
          <line
            key={edge.id}
            x1={source.x + source.width / 2}
            y1={source.y + source.height / 2}
            x2={target.x + target.width / 2}
            y2={target.y + target.height / 2}
            stroke={EDGE_COLOR}
            strokeOpacity={0.4}
            strokeWidth={1}
          />
        );
      })}
      {nodes.map((node) => {
        const box = boxes.get(node.id);
        if (!box) return null;
        const color = getNodeColor(node.data.color);
        return (
          <PreviewShape
            key={node.id}
            shape={node.data.shape}
            box={box}
            fill={color.fill}
            stroke={color.text}
          />
        );
      })}
    </svg>
  );
}
