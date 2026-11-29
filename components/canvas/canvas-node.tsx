"use client";

import { useCallback } from "react";
import {
  Handle,
  NodeResizer,
  Position,
  useReactFlow,
  type NodeProps,
} from "@xyflow/react";

import { NodeColorToolbar } from "@/components/canvas/node-color-toolbar";
import { NodeLabel } from "@/components/canvas/node-label";
import { NodeShapeView } from "@/components/canvas/node-shape";
import { getNodeColor } from "@/lib/canvas-node";
import {
  DEFAULT_NODE_SIZES,
  MIN_NODE_SIZE,
  type CanvasEdge,
  type CanvasNode as CanvasNodeType,
  type NodeColor,
} from "@/types/canvas";

/**
 * One handle per side. They are all `source` handles: the canvas uses
 * `ConnectionMode.Loose`, so any handle can connect to any other handle.
 * The side midpoints sit on every shape's outline (diamond and hexagon
 * vertices included).
 */
const HANDLE_POSITIONS = [
  Position.Top,
  Position.Right,
  Position.Bottom,
  Position.Left,
] as const;

/**
 * Renderer for `canvasNode`: draws the node's shape (from synced
 * `data.shape`) at the node's size, with the editable label centered inside
 * it, resize handles and a color toolbar when selected, and connection
 * handles that fade in when the node is hovered.
 *
 * Resizing and label edits go through React Flow's `onNodesChange`
 * (`dimensions` / `replace` changes), which `useLiveblocksFlow` writes to
 * Storage, so they sync like every other node update.
 */
export function CanvasNode({
  id,
  data,
  selected,
  width,
  height,
}: NodeProps<CanvasNodeType>) {
  const { updateNodeData } = useReactFlow<CanvasNodeType, CanvasEdge>();
  const color = getNodeColor(data.color);
  const fallback = DEFAULT_NODE_SIZES[data.shape] ?? DEFAULT_NODE_SIZES.rectangle;

  const handleLabelChange = useCallback(
    (label: string) => updateNodeData(id, { label }),
    [id, updateNodeData],
  );

  // Only the fill is stored; the text color is its pair from `NODE_COLORS`.
  const handleColorSelect = useCallback(
    (next: NodeColor) => updateNodeData(id, { color: next.fill }),
    [id, updateNodeData],
  );

  return (
    <div className="group">
      <NodeColorToolbar
        isVisible={selected}
        activeFill={color.fill}
        onSelect={handleColorSelect}
      />
      <NodeResizer
        isVisible={selected}
        minWidth={MIN_NODE_SIZE.width}
        minHeight={MIN_NODE_SIZE.height}
        lineClassName="!border-brand/40"
        handleClassName="!size-2 !rounded-sm !border !border-brand !bg-base"
      />
      <NodeShapeView
        shape={data.shape}
        width={width ?? fallback.width}
        height={height ?? fallback.height}
        fill={color.fill}
        textColor={color.text}
        selected={selected}
      >
        <NodeLabel label={data.label} onChange={handleLabelChange} />
      </NodeShapeView>
      {HANDLE_POSITIONS.map((position) => (
        <Handle
          key={position}
          id={position}
          type="source"
          position={position}
          className="!size-2.5 !border-2 !border-base !bg-white opacity-0 transition-opacity duration-150 group-hover:opacity-100"
        />
      ))}
    </div>
  );
}
