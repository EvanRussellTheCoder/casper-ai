"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { buildRoomId, generateRoomSuffix } from "@/lib/room-id";
import type { Project } from "@/types/project";

export type ProjectDialogKind = "create" | "rename" | "delete";

/** Project targeted by the Rename or Delete dialog. */
export type ProjectTarget = Pick<Project, "id" | "name">;

export interface ProjectActionsController {
  /** The open dialog, or `null` when none is open. */
  openDialog: ProjectDialogKind | null;
  /**
   * Project targeted by the Rename or Delete dialog. Kept after closing so
   * the dialog content stays stable during its exit animation.
   */
  target: ProjectTarget | null;
  /** Value of the name input in the Create and Rename dialogs. */
  name: string;
  /** Room ID (and project ID) the Create dialog will use; empty when invalid. */
  roomId: string;
  isSubmitting: boolean;
  /** Last request error for the open dialog. */
  error: string | null;
  setName: (name: string) => void;
  openCreate: () => void;
  openRename: (project: ProjectTarget) => void;
  openDelete: (project: ProjectTarget) => void;
  close: () => void;
  submitCreate: () => Promise<void>;
  submitRename: () => Promise<void>;
  submitDelete: () => Promise<void>;
}

/** Reads `{ error }` from a failed API response, with a fallback message. */
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "string"
    ) {
      return body.error;
    }
  } catch {
    // Non-JSON body; use the fallback below.
  }
  return `Request failed (${response.status})`;
}

/** Sends a JSON request and throws with the API's error message on failure. */
async function requestJson(
  url: string,
  method: "POST" | "PATCH" | "DELETE",
  body?: Record<string, unknown>,
): Promise<void> {
  const response = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }
}

function workspacePath(projectId: string): string {
  return `/editor/${encodeURIComponent(projectId)}`;
}

/**
 * Owns project dialog state (which dialog is open, and for which project),
 * the name form state, and the create / rename / delete mutations against
 * the project API.
 */
export function useProjectActions(): ProjectActionsController {
  const router = useRouter();

  const [openDialog, setOpenDialog] = useState<ProjectDialogKind | null>(null);
  const [target, setTarget] = useState<ProjectTarget | null>(null);
  const [name, setName] = useState("");
  const [roomSuffix, setRoomSuffix] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const roomId = roomSuffix ? buildRoomId(name, roomSuffix) : "";

  function close() {
    if (isSubmitting) return;
    setOpenDialog(null);
  }

  function openCreate() {
    setName("");
    setRoomSuffix(generateRoomSuffix());
    setTarget(null);
    setError(null);
    setOpenDialog("create");
  }

  function openRename(project: ProjectTarget) {
    setName(project.name);
    setTarget({ id: project.id, name: project.name });
    setError(null);
    setOpenDialog("rename");
  }

  function openDelete(project: ProjectTarget) {
    setTarget({ id: project.id, name: project.name });
    setError(null);
    setOpenDialog("delete");
  }

  /**
   * Runs a mutation with loading and error state. On success the dialog
   * closes and `onSuccess` runs; on failure the dialog stays open with the
   * error shown.
   */
  async function submit(mutate: () => Promise<void>, onSuccess: () => void) {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await mutate();
      setOpenDialog(null);
      onSuccess();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submitCreate() {
    if (openDialog !== "create" || !roomId) return;
    const id = roomId;
    await submit(
      () => requestJson("/api/projects", "POST", { id, name: name.trim() }),
      () => {
        router.push(workspacePath(id));
        // The sidebar lives in the shared layout, which navigation alone
        // does not re-render.
        router.refresh();
      },
    );
  }

  async function submitRename() {
    const trimmed = name.trim();
    if (openDialog !== "rename" || !target || !trimmed) return;
    const { id } = target;
    await submit(
      () =>
        requestJson(`/api/projects/${encodeURIComponent(id)}`, "PATCH", {
          name: trimmed,
        }),
      () => router.refresh(),
    );
  }

  async function submitDelete() {
    if (openDialog !== "delete" || !target) return;
    const { id } = target;
    // Read at submit time rather than via `usePathname()`, which would make
    // the whole editor shell dynamic and block prerendering.
    const isActiveWorkspace = window.location.pathname === workspacePath(id);
    await submit(
      () => requestJson(`/api/projects/${encodeURIComponent(id)}`, "DELETE"),
      () => {
        if (isActiveWorkspace) router.replace("/editor");
        router.refresh();
      },
    );
  }

  return {
    openDialog,
    target,
    name,
    roomId,
    isSubmitting,
    error,
    setName,
    openCreate,
    openRename,
    openDelete,
    close,
    submitCreate,
    submitRename,
    submitDelete,
  };
}
