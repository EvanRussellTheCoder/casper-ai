"use client";

import type { CSSProperties, PointerEvent } from "react";
import { NodeToolbar, Position } from "@xyflow/react";

import { cn } from "@/lib/utils";
import { NODE_COLORS, type NodeColor } from "@/types/canvas";

interface NodeColorToolbarProps {
  /** Shown only while the node is selected. */
  isVisible: boolean;
  /** The node's current fill (hex). */
  activeFill: string;
  onSelect: (color: NodeColor) => void;
}

/** Keep pointer presses inside the toolbar from reaching the canvas. */
const stopPointer = (event: PointerEvent) => event.stopPropagation();

/**
 * Floating swatch bar above a selected node: one swatch per `NODE_COLORS`
 * pair (fill with a dot of its text color). Choosing one calls `onSelect`
 * with the whole pair.
 *
 * `nodrag nopan nowheel` plus stopped pointer events keep clicks here from
 * dragging the node or panning the canvas.
 */
export function NodeColorToolbar({
  isVisible,
  activeFill,
  onSelect,
}: NodeColorToolbarProps) {
  return (
    <NodeToolbar isVisible={isVisible} position={Position.Top} offset={12}>
      <div
        role="toolbar"
        aria-label="Node color"
        className="nodrag nopan nowheel flex items-center gap-1.5 rounded-full border border-surface-border bg-elevated p-1.5 shadow-lg"
        onPointerDown={stopPointer}
        onDoubleClick={(event) => event.stopPropagation()}
      >
        {NODE_COLORS.map((color) => {
          const isActive = color.fill === activeFill;
          return (
            <button
              key={color.fill}
              type="button"
              aria-label={`Color ${color.fill}`}
              aria-pressed={isActive}
              onClick={() => onSelect(color)}
              style={
                {
                  backgroundColor: color.fill,
                  "--swatch-text": color.text,
                } as CSSProperties
              }
              className={cn(
                "flex size-6 items-center justify-center rounded-full border transition-shadow duration-150",
                "hover:shadow-[0_0_0_1px_var(--swatch-text),0_0_6px_0_var(--swatch-text)]",
                "focus-visible:outline-none focus-visible:shadow-[0_0_0_1px_var(--swatch-text),0_0_6px_0_var(--swatch-text)]",
                isActive
                  ? "border-transparent ring-2 ring-[var(--swatch-text)] ring-offset-2 ring-offset-elevated"
                  : "border-surface-border",
              )}
            >
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: color.text }}
              />
            </button>
          );
        })}
      </div>
    </NodeToolbar>
  );
}
