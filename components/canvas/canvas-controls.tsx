"use client";

import type { ReactNode } from "react";
import { useCanRedo, useCanUndo, useRedo, useUndo } from "@liveblocks/react/suspense";
import { useReactFlow } from "@xyflow/react";
import { Maximize, Minus, Plus, Redo2, Undo2 } from "lucide-react";

import { ZOOM_DURATION_MS } from "@/hooks/use-keyboard-shortcuts";

interface ControlButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}

function ControlButton({
  label,
  onClick,
  disabled,
  children,
}: ControlButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className="flex size-9 items-center justify-center rounded-full text-copy-muted transition-colors hover:bg-subtle hover:text-copy-primary disabled:pointer-events-none disabled:opacity-40"
    >
      {children}
    </button>
  );
}

/**
 * Floating bottom-left pill: zoom out / fit view / zoom in, then undo / redo
 * (Liveblocks history). Undo and redo are dimmed when there is nothing to do.
 */
export function CanvasControls() {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const undo = useUndo();
  const redo = useRedo();
  const canUndo = useCanUndo();
  const canRedo = useCanRedo();

  return (
    <div
      role="toolbar"
      aria-label="Canvas controls"
      className="absolute bottom-6 left-6 z-20 flex items-center gap-1 rounded-full border border-surface-border bg-surface p-1.5 shadow-lg"
    >
      <ControlButton
        label="Zoom out"
        onClick={() => void zoomOut({ duration: ZOOM_DURATION_MS })}
      >
        <Minus className="size-4" />
      </ControlButton>
      <ControlButton
        label="Fit view"
        onClick={() =>
          void fitView({ duration: ZOOM_DURATION_MS, maxZoom: 1 })
        }
      >
        <Maximize className="size-4" />
      </ControlButton>
      <ControlButton
        label="Zoom in"
        onClick={() => void zoomIn({ duration: ZOOM_DURATION_MS })}
      >
        <Plus className="size-4" />
      </ControlButton>

      <div aria-hidden className="mx-1 h-5 w-px bg-surface-border" />

      <ControlButton label="Undo" onClick={undo} disabled={!canUndo}>
        <Undo2 className="size-4" />
      </ControlButton>
      <ControlButton label="Redo" onClick={redo} disabled={!canRedo}>
        <Redo2 className="size-4" />
      </ControlButton>
    </div>
  );
}
