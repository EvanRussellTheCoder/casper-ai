"use client";

import type { FormEvent } from "react";

import { EditorDialog } from "@/components/editor/editor-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ProjectDialogsController } from "@/hooks/use-project-dialogs";

const FORM_ID = "create-project-form";

interface CreateProjectDialogProps {
  controller: ProjectDialogsController;
}

export function CreateProjectDialog({ controller }: CreateProjectDialogProps) {
  const { openDialog, name, slug, isSubmitting, setName, close, submitCreate } =
    controller;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitCreate();
  }

  return (
    <EditorDialog
      open={openDialog === "create"}
      onOpenChange={(open) => !open && close()}
      title="Create project"
      description="Name your new architecture workspace."
      footer={
        <>
          <Button variant="ghost" onClick={close} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} disabled={!slug || isSubmitting}>
            Create
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="grid gap-2">
        <label
          htmlFor="create-project-name"
          className="text-sm text-copy-secondary"
        >
          Project name
        </label>
        <Input
          id="create-project-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="My project"
          autoComplete="off"
          disabled={isSubmitting}
        />
        <p className="text-xs text-copy-muted" aria-live="polite">
          Slug:{" "}
          <span className="font-mono text-copy-secondary">
            {slug || "—"}
          </span>
        </p>
      </form>
    </EditorDialog>
  );
}
