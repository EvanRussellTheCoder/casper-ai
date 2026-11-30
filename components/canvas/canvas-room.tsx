"use client";

import {
  ClientSideSuspense,
  LiveblocksProvider,
  RoomProvider,
} from "@liveblocks/react/suspense";
import { ReactFlowProvider } from "@xyflow/react";
import { ErrorBoundary } from "react-error-boundary";

import { CanvasFlow } from "@/components/canvas/canvas-flow";

import "@xyflow/react/dist/style.css";

interface CanvasRoomProps {
  /** Liveblocks room ID (= project ID). */
  roomId: string;
}

/**
 * Client entry for the workspace canvas: authenticates with
 * `/api/liveblocks-auth`, joins the project's room, and renders the
 * collaborative React Flow canvas with loading and error fallbacks.
 */
export function CanvasRoom({ roomId }: CanvasRoomProps) {
  return (
    <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
      <RoomProvider
        id={roomId}
        initialPresence={{ cursor: null, thinking: false }}
      >
        <ErrorBoundary fallback={<CanvasError />}>
          <ClientSideSuspense fallback={<CanvasLoading />}>
            <ReactFlowProvider>
              <CanvasFlow projectId={roomId} />
            </ReactFlowProvider>
          </ClientSideSuspense>
        </ErrorBoundary>
      </RoomProvider>
    </LiveblocksProvider>
  );
}

function CanvasLoading() {
  return (
    <div className="flex h-full items-center justify-center bg-base">
      <p className="text-sm text-copy-faint">Loading canvas…</p>
    </div>
  );
}

function CanvasError() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-1 bg-base px-6 text-center">
      <p className="text-sm text-copy-secondary">
        Couldn&apos;t connect to the canvas.
      </p>
      <p className="text-xs text-copy-faint">
        Check your connection and reload the page.
      </p>
    </div>
  );
}
