"use client";

import { useEffect, useRef, useState } from "react";
import { useHistory } from "@liveblocks/react/suspense";
import type { EdgeChange, NodeChange, ReactFlowInstance } from "@xyflow/react";

import { readErrorMessage } from "@/lib/api-error";
import { parseCanvasSnapshot } from "@/lib/canvas-snapshot";
import type { CanvasEdge, CanvasNode } from "@/types/canvas";

/**
 * - `loading`: the room was empty on open; fetching the saved canvas.
 * - `ready`: the room already had content, or the saved canvas was handled.
 * - `failed`: the saved canvas couldn't be fetched.
 */
export type CanvasRestoreState = "loading" | "ready" | "failed";

interface UseCanvasRestoreOptions {
  projectId: string;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  reactFlow: ReactFlowInstance<CanvasNode, CanvasEdge>;
  onNodesChange: (changes: NodeChange<CanvasNode>[]) => void;
  onEdgesChange: (changes: EdgeChange<CanvasEdge>[]) => void;
}

/**
 * Loads the saved canvas (Vercel Blob, via the canvas API) into the
 * Liveblocks room when the editor opens on an empty room. If the room
 * already has nodes or edges, nothing is fetched, so active collaboration is
 * never overwritten. The room is checked again when the response arrives, in
 * case someone started drawing in the meantime.
 *
 * Must be called after Liveblocks Storage has loaded (the canvas suspends
 * until it has), so the first `nodes`/`edges` are the room's real contents.
 */
export function useCanvasRestore({
  projectId,
  nodes,
  edges,
  reactFlow,
  onNodesChange,
  onEdgesChange,
}: UseCanvasRestoreOptions): CanvasRestoreState {
  const history = useHistory();
  const [state, setState] = useState<CanvasRestoreState>(() =>
    nodes.length > 0 || edges.length > 0 ? "ready" : "loading",
  );

  const latestRef = useRef({ nodes, edges });
  useEffect(() => {
    latestRef.current = { nodes, edges };
  }, [nodes, edges]);

  useEffect(() => {
    if (state !== "loading") return;
    let cancelled = false;

    async function restore() {
      try {
        const response = await fetch(
          `/api/projects/${encodeURIComponent(projectId)}/canvas`,
          { cache: "no-store" },
        );
        if (!response.ok) throw new Error(await readErrorMessage(response));
        const body: unknown = await response.json();
        if (cancelled) return;

        const saved =
          typeof body === "object" && body !== null && "canvas" in body
            ? parseCanvasSnapshot(body.canvas)
            : null;
        const current = latestRef.current;
        const roomIsEmpty =
          current.nodes.length === 0 && current.edges.length === 0;

        if (saved && roomIsEmpty && saved.nodes.length > 0) {
          // Write through Liveblocks so everyone in the room gets it. The
          // load is not an undo step: undoing it would wipe the canvas for
          // all collaborators.
          history.pause();
          try {
            onNodesChange(saved.nodes.map((item) => ({ type: "add", item })));
            onEdgesChange(saved.edges.map((item) => ({ type: "add", item })));
          } finally {
            history.resume();
          }
          history.clear();

          // Wait for React Flow to render the nodes before fitting to them.
          requestAnimationFrame(() =>
            requestAnimationFrame(
              () => void reactFlow.fitView({ maxZoom: 1, duration: 300 }),
            ),
          );
        }
        setState("ready");
      } catch (error) {
        if (cancelled) return;
        console.error("Failed to load the saved canvas", error);
        setState("failed");
      }
    }

    void restore();
    return () => {
      cancelled = true;
    };
  }, [state, projectId, history, reactFlow, onNodesChange, onEdgesChange]);

  return state;
}
