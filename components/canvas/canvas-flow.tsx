"use client";

import { useCallback, type DragEvent, type MouseEvent } from "react";
import {
  useRedo,
  useUndo,
  useUpdateMyPresence,
} from "@liveblocks/react/suspense";
import { useLiveblocksFlow } from "@liveblocks/react-flow";
import {
  Background,
  BackgroundVariant,
  ConnectionLineType,
  ConnectionMode,
  MiniMap,
  ReactFlow,
  useReactFlow,
  type DefaultEdgeOptions,
  type EdgeTypes,
  type IsValidConnection,
  type NodeTypes,
} from "@xyflow/react";

import { CanvasControls } from "@/components/canvas/canvas-controls";
import { CanvasEdge as CanvasEdgeView } from "@/components/canvas/canvas-edge";
import { CanvasNode } from "@/components/canvas/canvas-node";
import { LiveCursors } from "@/components/canvas/live-cursors";
import { PresenceAvatars } from "@/components/canvas/presence-avatars";
import { SHAPE_PANEL_ATTR, ShapePanel } from "@/components/canvas/shape-panel";
import { useCanvasAutosave } from "@/hooks/use-canvas-autosave";
import { useCanvasRestore } from "@/hooks/use-canvas-restore";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { useTemplateImporter } from "@/hooks/use-template-importer";
import { DEFAULT_EDGE_OPTIONS } from "@/lib/canvas-edge";
import { createCanvasNode } from "@/lib/canvas-node";
import { parseShapeDragPayload, SHAPE_DRAG_MIME } from "@/lib/shape-drag";
import {
  CANVAS_EDGE_TYPE,
  CANVAS_NODE_TYPE,
  type CanvasEdge,
  type CanvasNode as CanvasNodeType,
} from "@/types/canvas";

const nodeTypes: NodeTypes = { [CANVAS_NODE_TYPE]: CanvasNode };
const edgeTypes: EdgeTypes = { [CANVAS_EDGE_TYPE]: CanvasEdgeView };

/** Merged into every new connection before `onConnect` (see `lib/canvas-edge.ts`). */
const defaultEdgeOptions: DefaultEdgeOptions = DEFAULT_EDGE_OPTIONS;

/** Edges must join two different nodes (no self-loops). */
const isValidConnection: IsValidConnection<CanvasEdge> = (connection) =>
  connection.source !== connection.target;

interface CanvasFlowProps {
  /** Project ID (= Liveblocks room ID), used by the canvas save/load API. */
  projectId: string;
}

/**
 * React Flow canvas whose nodes and edges live in Liveblocks Storage.
 * Suspends until Storage is loaded. An empty room is filled from the saved
 * canvas (Vercel Blob), and changes are autosaved back to it.
 * Shapes dragged from the shape panel are dropped in as new nodes, and
 * starter templates are imported through the navbar Templates button.
 * Must render inside a `ReactFlowProvider`.
 */
export function CanvasFlow({ projectId }: CanvasFlowProps) {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, onDelete } =
    useLiveblocksFlow<CanvasNodeType, CanvasEdge>({
      suspense: true,
      nodes: { initial: [] },
      edges: { initial: [] },
    });
  const reactFlow = useReactFlow<CanvasNodeType, CanvasEdge>();
  const { screenToFlowPosition } = reactFlow;
  const undo = useUndo();
  const redo = useRedo();
  useKeyboardShortcuts({ reactFlow, onUndo: undo, onRedo: redo });
  useTemplateImporter({ reactFlow, onNodesChange, onEdgesChange });
  const restoreState = useCanvasRestore({
    projectId,
    nodes,
    edges,
    reactFlow,
    onNodesChange,
    onEdgesChange,
  });
  useCanvasAutosave({ projectId, nodes, edges, restoreState });
  const updateMyPresence = useUpdateMyPresence();

  // Broadcast the cursor in flow coordinates so it lands on the same spot of
  // the diagram for everyone, whatever their pan/zoom.
  const handleMouseMove = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      updateMyPresence({
        cursor: screenToFlowPosition({ x: event.clientX, y: event.clientY }),
      });
    },
    [screenToFlowPosition, updateMyPresence],
  );

  const handleMouseLeave = useCallback(() => {
    updateMyPresence({ cursor: null });
  }, [updateMyPresence]);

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
        edgeTypes={edgeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        connectionLineType={ConnectionLineType.SmoothStep}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        isValidConnection={isValidConnection}
        onDelete={onDelete}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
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
        <LiveCursors />
      </ReactFlow>
      <PresenceAvatars />
      <ShapePanel />
      <CanvasControls />
    </div>
  );
}
