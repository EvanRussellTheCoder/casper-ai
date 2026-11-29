"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Link2, X } from "lucide-react";

import { CollaboratorAvatar } from "@/components/editor/collaborator-avatar";
import { DialogError } from "@/components/editor/dialog-error";
import { EditorDialog } from "@/components/editor/editor-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CollaboratorsController } from "@/hooks/use-collaborators";
import type { Collaborator } from "@/types/collaborator";
import type { Project } from "@/types/project";

const COPIED_FEEDBACK_MS = 2000;

interface ShareDialogProps {
  project: Project;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  controller: CollaboratorsController;
}

/** Copies the workspace URL and shows `Copied!` for a moment. */
function CopyLinkButton({ projectId }: { projectId: string }) {
  const [copied, setCopied] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timeout.current) clearTimeout(timeout.current);
    },
    []
  );

  async function copy() {
    const url = `${window.location.origin}/editor/${encodeURIComponent(projectId)}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      return;
    }
    setCopied(true);
    if (timeout.current) clearTimeout(timeout.current);
    timeout.current = setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS);
  }

  return (
    <Button variant="outline" onClick={() => void copy()} className="sm:mr-auto">
      {copied ? (
        <Check data-icon="inline-start" className="text-success" />
      ) : (
        <Link2 data-icon="inline-start" />
      )}
      {copied ? "Copied!" : "Copy link"}
    </Button>
  );
}

interface CollaboratorRowProps {
  collaborator: Collaborator;
  /** Present for owners only; collaborators see the list read-only. */
  onRemove?: () => void;
  isRemoving: boolean;
}

function CollaboratorRow({
  collaborator,
  onRemove,
  isRemoving,
}: CollaboratorRowProps) {
  return (
    <li className="flex items-center gap-3 py-2">
      <CollaboratorAvatar collaborator={collaborator} />
      <div className="min-w-0 flex-1">
        {collaborator.name ? (
          <>
            <p className="truncate text-sm text-copy-primary">
              {collaborator.name}
            </p>
            <p className="truncate text-xs text-copy-muted">
              {collaborator.email}
            </p>
          </>
        ) : (
          <p className="truncate text-sm text-copy-primary">
            {collaborator.email}
          </p>
        )}
      </div>
      {onRemove ? (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onRemove}
          disabled={isRemoving}
          aria-label={`Remove ${collaborator.name ?? collaborator.email}`}
          className="text-copy-muted hover:text-error"
        >
          <X />
        </Button>
      ) : null}
    </li>
  );
}

/**
 * Share dialog. Owners invite by email, remove collaborators, and copy the
 * project link; collaborators only see who has access.
 */
export function ShareDialog({
  project,
  open,
  onOpenChange,
  controller,
}: ShareDialogProps) {
  const {
    collaborators,
    isLoading,
    loadError,
    isInviting,
    inviteError,
    removingId,
    removeError,
    invite,
    remove,
  } = controller;
  const isOwner = project.role === "owner";
  const [email, setEmail] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;
    if (await invite(email)) setEmail("");
  }

  let list;
  if (isLoading && collaborators.length === 0) {
    list = <p className="py-4 text-sm text-copy-muted">Loading…</p>;
  } else if (loadError) {
    list = <DialogError message={loadError} />;
  } else if (collaborators.length === 0) {
    list = (
      <p className="py-4 text-sm text-copy-muted">No collaborators yet.</p>
    );
  } else {
    list = (
      <ul className="max-h-64 divide-y divide-surface-border overflow-y-auto">
        {collaborators.map((collaborator) => (
          <CollaboratorRow
            key={collaborator.id}
            collaborator={collaborator}
            onRemove={isOwner ? () => void remove(collaborator.id) : undefined}
            isRemoving={removingId === collaborator.id}
          />
        ))}
      </ul>
    );
  }

  return (
    <EditorDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Share “${project.name}”`}
      description={
        isOwner
          ? "Invite people by email to collaborate on this project."
          : "Only the project owner can manage access."
      }
      initialFocus={isOwner ? inputRef : undefined}
      footer={
        <>
          {isOwner ? <CopyLinkButton projectId={project.id} /> : null}
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </>
      }
    >
      {isOwner ? (
        <form onSubmit={handleInvite} className="grid gap-2">
          <label htmlFor="invite-email" className="text-sm text-copy-secondary">
            Invite by email
          </label>
          <div className="flex gap-2">
            <Input
              ref={inputRef}
              id="invite-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              autoComplete="off"
              disabled={isInviting}
            />
            <Button type="submit" disabled={!email.trim() || isInviting}>
              Invite
            </Button>
          </div>
          <DialogError message={inviteError} />
        </form>
      ) : null}

      <section className="grid gap-1">
        <h3 className="text-sm text-copy-secondary">Collaborators</h3>
        {list}
        <DialogError message={removeError} />
      </section>
    </EditorDialog>
  );
}
