"use client";

import { useCallback, useState, type MouseEvent } from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  useReactFlow,
  type EdgeProps,
} from "@xyflow/react";

import { EdgeLabel } from "@/components/canvas/edge-label";
import { cn } from "@/lib/utils";
import type {
  CanvasEdge as CanvasEdgeType,
  CanvasNode,
} from "@/types/canvas";

/** Invisible hit area around the path, so thin edges are easy to grab. */
const INTERACTION_WIDTH = 24;

/**
 * Renderer for `canvasEdge`: a right-angle (smooth-step) path, dimmed at
 * rest and full brightness when hovered or selected. Double-clicking the
 * edge (or its label) edits the label inline at the path midpoint.
 *
 * Label edits go through `updateEdgeData` → `onEdgesChange` (`replace`),
 * which `useLiveblocksFlow` writes to Storage, so they sync to the room.
 */
export function CanvasEdge({
  id,
  data,
  selected,
  sourceX,
  sourceY,
  sourcePosition,
  targetX,
  targetY,
  targetPosition,
  markerEnd,
  style,
}: EdgeProps<CanvasEdgeType>) {
  const { updateEdgeData } = useReactFlow<CanvasNode, CanvasEdgeType>();
  const [isEditing, setIsEditing] = useState(false);

  const [path, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 8,
  });

  const handleLabelChange = useCallback(
    (label: string) => updateEdgeData(id, { label }),
    [id, updateEdgeData],
  );

  const startEditing = useCallback(() => setIsEditing(true), []);
  const stopEditing = useCallback(() => setIsEditing(false), []);

  const handleDoubleClick = (event: MouseEvent) => {
    event.stopPropagation();
    startEditing();
  };

  return (
    <>
      {/* `nopan` keeps a double-click on the edge from zooming the canvas. */}
      <g className="group nopan" onDoubleClick={handleDoubleClick}>
        <BaseEdge
          id={id}
          path={path}
          markerEnd={markerEnd}
          style={style}
          interactionWidth={INTERACTION_WIDTH}
          className={cn(
            "transition-opacity",
            selected ? "opacity-100" : "opacity-50 group-hover:opacity-100",
          )}
        />
      </g>
      <EdgeLabelRenderer>
        <div
          className="nodrag nopan pointer-events-auto absolute"
          style={{
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
          }}
        >
          <EdgeLabel
            label={data?.label ?? ""}
            isEditing={isEditing}
            onStartEditing={startEditing}
            onStopEditing={stopEditing}
            onChange={handleLabelChange}
          />
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
