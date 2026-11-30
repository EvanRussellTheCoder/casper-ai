"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";

import { useCanvasSave } from "@/components/editor/canvas-save-provider";
import type { CanvasRestoreState } from "@/hooks/use-canvas-restore";
import { readErrorMessage } from "@/lib/api-error";
import { toCanvasSnapshot } from "@/lib/canvas-snapshot";
import type { CanvasEdge, CanvasNode } from "@/types/canvas";

/** Quiet period after the last change before an autosave is sent. */
const AUTOSAVE_DELAY_MS = 1500;

const LOAD_FAILED_MESSAGE =
  "Couldn't load the saved canvas, so autosave is paused. Click to save the current canvas anyway.";

interface UseCanvasAutosaveOptions {
  projectId: string;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  /** Autosave only runs once the saved canvas has been restored (or skipped). */
  restoreState: CanvasRestoreState;
}

/**
 * Watches the canvas nodes and edges and saves them through
 * `PUT /api/projects/[projectId]/canvas`, debounced so a drag or a burst of
 * typing becomes one write. Reports `idle`/`saving`/`saved`/`error` to the
 * navbar Save button and registers an immediate save for it.
 *
 * - The state right after the restore is the baseline: opening a project
 *   never writes; only changes do. Selection and other local UI state are
 *   not part of the snapshot, so they don't trigger saves.
 * - Saves run one at a time. Changes made while a save is in flight are
 *   picked up by a follow-up save, so writes never land out of order.
 * - Nothing is saved while the restore is loading (that would overwrite the
 *   saved canvas with an empty one). If the restore failed, autosave stays
 *   off; the Save button can still force a save.
 */
export function useCanvasAutosave({
  projectId,
  nodes,
  edges,
  restoreState,
}: UseCanvasAutosaveOptions) {
  const { registerSaver, setStatus } = useCanvasSave();

  const json = useMemo(
    () => JSON.stringify(toCanvasSnapshot(nodes, edges)),
    [nodes, edges],
  );

  const latestRef = useRef(json);
  /** Last JSON persisted (or the restored baseline); `null` = none yet. */
  const savedRef = useRef<string | null>(null);
  const isSavingRef = useRef(false);
  const restoreStateRef = useRef(restoreState);

  useEffect(() => {
    latestRef.current = json;
    restoreStateRef.current = restoreState;
  }, [json, restoreState]);

  const save = useCallback(async () => {
    if (isSavingRef.current) return; // the running loop picks up new changes
    isSavingRef.current = true;
    try {
      while (latestRef.current !== savedRef.current) {
        const body = latestRef.current;
        setStatus("saving");
        const response = await fetch(
          `/api/projects/${encodeURIComponent(projectId)}/canvas`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body,
          },
        );
        if (!response.ok) throw new Error(await readErrorMessage(response));
        savedRef.current = body;
      }
      setStatus("saved");
    } catch (error) {
      console.error("Failed to save the canvas", error);
      setStatus(
        "error",
        error instanceof Error
          ? `Save failed: ${error.message}. Click to retry.`
          : "Save failed. Click to retry.",
      );
    } finally {
      isSavingRef.current = false;
    }
  }, [projectId, setStatus]);

  // Save-now for the navbar button. Blocked only while the restore is
  // loading; after a failed restore it is the explicit way to save.
  useEffect(
    () =>
      registerSaver(() => {
        if (restoreStateRef.current === "loading") return;
        void save();
      }),
    [registerSaver, save],
  );

  useEffect(() => {
    if (restoreState === "failed") setStatus("error", LOAD_FAILED_MESSAGE);
  }, [restoreState, setStatus]);

  // Debounced autosave.
  useEffect(() => {
    if (restoreState !== "ready") return;
    if (savedRef.current === null) {
      savedRef.current = json; // baseline: the canvas as opened/restored
      return;
    }
    if (json === savedRef.current) return;
    if (!isSavingRef.current) setStatus("idle");

    const timer = setTimeout(() => void save(), AUTOSAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [json, restoreState, save, setStatus]);
}
