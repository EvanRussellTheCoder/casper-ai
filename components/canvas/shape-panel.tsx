"use client";

import { useRef, type DragEvent } from "react";
import {
  Circle,
  Cylinder,
  Diamond,
  Hexagon,
  Pill,
  RectangleHorizontal,
  type LucideIcon,
} from "lucide-react";

import { NodeShapeView } from "@/components/canvas/node-shape";
import { createShapeDragPayload, SHAPE_DRAG_MIME } from "@/lib/shape-drag";
import {
  DEFAULT_NODE_COLOR,
  DEFAULT_NODE_SIZES,
  NODE_SHAPES,
  type NodeShape,
} from "@/types/canvas";

const SHAPE_ICONS: Record<NodeShape, LucideIcon> = {
  rectangle: RectangleHorizontal,
  diamond: Diamond,
  circle: Circle,
  pill: Pill,
  cylinder: Cylinder,
  hexagon: Hexagon,
};

/**
 * Sets the drag payload and uses the shape's ghost as the browser drag image.
 * The browser keeps the image under the cursor and removes it when the drag
 * ends, whether the shape was dropped or the drag was cancelled.
 */
function handleDragStart(
  event: DragEvent<HTMLButtonElement>,
  shape: NodeShape,
  ghost: HTMLElement | null,
) {
  const payload = createShapeDragPayload(shape);
  event.dataTransfer.setData(SHAPE_DRAG_MIME, JSON.stringify(payload));
  event.dataTransfer.effectAllowed = "copy";
  if (ghost) {
    // Cursor at the center, matching where the drop places the node.
    event.dataTransfer.setDragImage(
      ghost,
      payload.size.width / 2,
      payload.size.height / 2,
    );
  }
}

/** Marks the panel so the canvas can ignore drops onto it. */
export const SHAPE_PANEL_ATTR = "data-shape-panel";

/** Floating bottom-center toolbar of shapes to drag onto the canvas. */
export function ShapePanel() {
  const ghostRefs = useRef<Partial<Record<NodeShape, HTMLDivElement | null>>>(
    {},
  );

  return (
    <>
      <div
        {...{ [SHAPE_PANEL_ATTR]: "" }}
        role="toolbar"
        aria-label="Shapes"
        className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full border border-surface-border bg-surface p-1.5 shadow-lg"
      >
        {NODE_SHAPES.map((shape) => {
          const Icon = SHAPE_ICONS[shape];
          return (
            <button
              key={shape}
              type="button"
              draggable
              onDragStart={(event) =>
                handleDragStart(event, shape, ghostRefs.current[shape] ?? null)
              }
              title={`Drag ${shape} onto the canvas`}
              aria-label={`${shape} shape`}
              className="flex size-9 cursor-grab items-center justify-center rounded-full text-copy-muted transition-colors hover:bg-subtle hover:text-copy-primary active:cursor-grabbing"
            >
              <Icon className="size-4" />
            </button>
          );
        })}
      </div>
      {/*
        Drag previews: one ghost per shape at its default drop size, rendered
        off-screen (drag images must be laid out, so not display: none).
      */}
      <div
        aria-hidden
        className="pointer-events-none fixed top-0 -left-[10000px] flex flex-col items-start gap-4"
      >
        {NODE_SHAPES.map((shape) => (
          <div
            key={shape}
            ref={(el) => {
              ghostRefs.current[shape] = el;
            }}
            className="opacity-70"
          >
            <NodeShapeView
              shape={shape}
              width={DEFAULT_NODE_SIZES[shape].width}
              height={DEFAULT_NODE_SIZES[shape].height}
              fill={DEFAULT_NODE_COLOR.fill}
              textColor={DEFAULT_NODE_COLOR.text}
            />
          </div>
        ))}
      </div>
    </>
  );
}
