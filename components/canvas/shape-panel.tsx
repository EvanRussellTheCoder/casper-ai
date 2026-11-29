"use client";

import type { DragEvent } from "react";
import {
  Circle,
  Cylinder,
  Diamond,
  Hexagon,
  Pill,
  RectangleHorizontal,
  type LucideIcon,
} from "lucide-react";

import { createShapeDragPayload, SHAPE_DRAG_MIME } from "@/lib/shape-drag";
import { NODE_SHAPES, type NodeShape } from "@/types/canvas";

const SHAPE_ICONS: Record<NodeShape, LucideIcon> = {
  rectangle: RectangleHorizontal,
  diamond: Diamond,
  circle: Circle,
  pill: Pill,
  cylinder: Cylinder,
  hexagon: Hexagon,
};

function handleDragStart(event: DragEvent<HTMLButtonElement>, shape: NodeShape) {
  event.dataTransfer.setData(
    SHAPE_DRAG_MIME,
    JSON.stringify(createShapeDragPayload(shape)),
  );
  event.dataTransfer.effectAllowed = "copy";
}

/** Marks the panel so the canvas can ignore drops onto it. */
export const SHAPE_PANEL_ATTR = "data-shape-panel";

/** Floating bottom-center toolbar of shapes to drag onto the canvas. */
export function ShapePanel() {
  return (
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
            onDragStart={(event) => handleDragStart(event, shape)}
            title={`Drag ${shape} onto the canvas`}
            aria-label={`${shape} shape`}
            className="flex size-9 cursor-grab items-center justify-center rounded-full text-copy-muted transition-colors hover:bg-subtle hover:text-copy-primary active:cursor-grabbing"
          >
            <Icon className="size-4" />
          </button>
        );
      })}
    </div>
  );
}
