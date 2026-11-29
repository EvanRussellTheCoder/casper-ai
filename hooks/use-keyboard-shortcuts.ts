"use client";

import { useEffect } from "react";
import type { ReactFlowInstance } from "@xyflow/react";

/** Zoom animation length shared by the control bar and the shortcuts. */
export const ZOOM_DURATION_MS = 200;

interface KeyboardShortcutsOptions {
  reactFlow: Pick<ReactFlowInstance, "zoomIn" | "zoomOut">;
  onUndo: () => void;
  onRedo: () => void;
}

/** True while the user is typing (inputs, textareas, contenteditable). */
function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.closest("input, textarea, select, [contenteditable='true']") !==
      null
  );
}

/**
 * Canvas keyboard shortcuts, listened for on `window`:
 * `+`/`=` zoom in, `-` zoom out, Cmd/Ctrl+Z undo,
 * Cmd/Ctrl+Shift+Z or Cmd/Ctrl+Y redo. Ignored while typing.
 */
export function useKeyboardShortcuts({
  reactFlow,
  onUndo,
  onRedo,
}: KeyboardShortcutsOptions) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || isEditableTarget(event.target)) return;

      const mod = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();

      if (mod) {
        if (event.altKey) return;
        if (key === "z") {
          event.preventDefault();
          if (event.shiftKey) onRedo();
          else onUndo();
        } else if (key === "y" && !event.shiftKey) {
          event.preventDefault();
          onRedo();
        }
        return;
      }

      if (event.altKey) return;
      if (key === "+" || key === "=") {
        event.preventDefault();
        void reactFlow.zoomIn({ duration: ZOOM_DURATION_MS });
      } else if (key === "-") {
        event.preventDefault();
        void reactFlow.zoomOut({ duration: ZOOM_DURATION_MS });
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [reactFlow, onUndo, onRedo]);
}
