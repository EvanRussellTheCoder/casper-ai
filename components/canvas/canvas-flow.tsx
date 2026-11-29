"use client";

import { useCallback, type DragEvent } from "react";
import { useLiveblocksFlow } from "@liveblocks/react-flow";
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  MiniMap,
  ReactFlow,
  useReactFlow,
  type NodeTypes,
} from "@xyflow/react";

import { CanvasNode } from "@/components/canvas/canvas-node";
import { SHAPE_PANEL_ATTR, ShapePanel } from "@/components/canvas/shape-panel";
import { createCanvasNode } from "@/lib/canvas-node";
import { parseShapeDragPayload, SHAPE_DRAG_MIME } from "@/lib/shape-drag";
import {
  CANVAS_NODE_TYPE,
  type CanvasEdge,
  type CanvasNode as CanvasNodeType,
} from "@/types/canvas";

const nodeTypes: NodeTypes = { [CANVAS_NODE_TYPE]: CanvasNode };

/**
 * React Flow canvas whose nodes and edges live in Liveblocks Storage.
 * Suspends until Storage is loaded; the room starts with no nodes or edges.
 * Shapes dragged from the shape panel are dropped in as new nodes.
 * Must render inside a `ReactFlowProvider`.
 */
export function CanvasFlow() {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, onDelete } =
    useLiveblocksFlow<CanvasNodeType, CanvasEdge>({
      suspense: true,
      nodes: { initial: [] },
      edges: { initial: [] },
    });
  const { screenToFlowPosition } = useReactFlow();

  const handleDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    if (!event.dataTransfer.types.includes(SHAPE_DRAG_MIME)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  }, []);

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      const payload = parseShapeDragPayload(
        event.dataTransfer.getData(SHAPE_DRAG_MIME),
      );
      if (!payload) return;
      event.preventDefault();
      // Dropping back onto the shape panel cancels the drag.
      if ((event.target as Element).closest(`[${SHAPE_PANEL_ATTR}]`)) return;

      // Screen → flow coordinates (accounts for pan and zoom), then offset
      // by half the node size so the shape is centered on the cursor.
      const cursor = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      const position = {
        x: cursor.x - payload.size.width / 2,
        y: cursor.y - payload.size.height / 2,
      };
      onNodesChange([
        {
          type: "add",
          item: createCanvasNode(payload.shape, payload.size, position),
        },
      ]);
    },
    [screenToFlowPosition, onNodesChange],
  );

  return (
    <div
      className="relative size-full"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDelete={onDelete}
        connectionMode={ConnectionMode.Loose}
        fitView
        fitViewOptions={{ maxZoom: 1 }}
        colorMode="dark"
        className="bg-base"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="var(--border-subtle)"
        />
        <MiniMap
          pannable
          zoomable
          bgColor="var(--bg-surface)"
          maskColor="rgba(8, 8, 9, 0.6)"
          nodeColor="var(--border-subtle)"
        />
      </ReactFlow>
      <ShapePanel />
    </div>
  );
}
