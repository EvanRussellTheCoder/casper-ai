"use client";

import { useRef, useState } from "react";

import { readErrorMessage } from "@/lib/api-error";
import type { Collaborator } from "@/types/collaborator";

export interface CollaboratorsController {
  collaborators: Collaborator[];
  isLoading: boolean;
  loadError: string | null;
  isInviting: boolean;
  inviteError: string | null;
  /** ID of the collaborator being removed, if any. */
  removingId: string | null;
  removeError: string | null;
  /** Fetches the collaborator list; call when the share dialog opens. */
  load: () => Promise<void>;
  /** Invites by email. Resolves `true` on success so the form can clear. */
  invite: (email: string) => Promise<boolean>;
  remove: (collaboratorId: string) => Promise<void>;
}

function isCollaborator(value: unknown): value is Collaborator {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "email" in value &&
    typeof value.email === "string"
  );
}

function errorMessage(cause: unknown): string {
  return cause instanceof Error ? cause.message : "Something went wrong";
}

/** Lists, invites, and removes a project's collaborators via the collaborators API. */
export function useCollaborators(projectId: string): CollaboratorsController {
  const baseUrl = `/api/projects/${encodeURIComponent(projectId)}/collaborators`;

  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isInviting, setIsInviting] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [removeError, setRemoveError] = useState<string | null>(null);
  /** Ignores responses from loads that a newer load superseded. */
  const latestLoad = useRef(0);

  async function load() {
    const requestId = ++latestLoad.current;
    setIsLoading(true);
    setLoadError(null);
    setInviteError(null);
    setRemoveError(null);
    try {
      const response = await fetch(baseUrl);
      if (!response.ok) throw new Error(await readErrorMessage(response));
      const body: unknown = await response.json();
      const list =
        typeof body === "object" && body !== null && "collaborators" in body
          ? body.collaborators
          : null;
      if (!Array.isArray(list) || !list.every(isCollaborator)) {
        throw new Error("Unexpected response from server");
      }
      if (requestId === latestLoad.current) setCollaborators(list);
    } catch (cause) {
      if (requestId === latestLoad.current) setLoadError(errorMessage(cause));
    } finally {
      if (requestId === latestLoad.current) setIsLoading(false);
    }
  }

  async function invite(email: string): Promise<boolean> {
    if (isInviting) return false;
    setIsInviting(true);
    setInviteError(null);
    try {
      const response = await fetch(baseUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) throw new Error(await readErrorMessage(response));
      const body: unknown = await response.json();
      const collaborator =
        typeof body === "object" && body !== null && "collaborator" in body
          ? body.collaborator
          : null;
      if (!isCollaborator(collaborator)) {
        throw new Error("Unexpected response from server");
      }
      setCollaborators((current) => [...current, collaborator]);
      return true;
    } catch (cause) {
      setInviteError(errorMessage(cause));
      return false;
    } finally {
      setIsInviting(false);
    }
  }

  async function remove(collaboratorId: string) {
    if (removingId) return;
    setRemovingId(collaboratorId);
    setRemoveError(null);
    try {
      const response = await fetch(
        `${baseUrl}/${encodeURIComponent(collaboratorId)}`,
        { method: "DELETE" },
      );
      if (!response.ok) throw new Error(await readErrorMessage(response));
      setCollaborators((current) =>
        current.filter((collaborator) => collaborator.id !== collaboratorId),
      );
    } catch (cause) {
      setRemoveError(errorMessage(cause));
    } finally {
      setRemovingId(null);
    }
  }

  return {
    collaborators,
    isLoading,
    loadError,
    isInviting,
    inviteError,
    removingId,
    removeError,
    load,
    invite,
    remove,
  };
}
