"use client";

import { useRef, type FormEvent } from "react";

import { DialogError } from "@/components/editor/dialog-error";
import { EditorDialog } from "@/components/editor/editor-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ProjectActionsController } from "@/hooks/use-project-actions";

const FORM_ID = "rename-project-form";

interface RenameProjectDialogProps {
  controller: ProjectActionsController;
}

export function RenameProjectDialog({ controller }: RenameProjectDialogProps) {
  const {
    openDialog,
    target,
    name,
    isSubmitting,
    error,
    setName,
    close,
    submitRename,
  } = controller;
  const inputRef = useRef<HTMLInputElement>(null);
  const canSubmit = name.trim() !== "" && name.trim() !== target?.name;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (canSubmit) void submitRename();
  }

  return (
    <EditorDialog
      open={openDialog === "rename"}
      onOpenChange={(open) => !open && close()}
      title="Rename project"
      description={target ? `Rename “${target.name}”.` : undefined}
      initialFocus={inputRef}
      footer={
        <>
          <Button variant="ghost" onClick={close} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            disabled={!canSubmit || isSubmitting}
          >
            Rename
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="grid gap-2">
        <label
          htmlFor="rename-project-name"
          className="text-sm text-copy-secondary"
        >
          Project name
        </label>
        <Input
          ref={inputRef}
          id="rename-project-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="off"
          disabled={isSubmitting}
        />
        <DialogError message={error} />
      </form>
    </EditorDialog>
  );
}
