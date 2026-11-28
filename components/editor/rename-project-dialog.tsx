"use client";

import { useRef, type FormEvent } from "react";

import { EditorDialog } from "@/components/editor/editor-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ProjectDialogsController } from "@/hooks/use-project-dialogs";

const FORM_ID = "rename-project-form";

interface RenameProjectDialogProps {
  controller: ProjectDialogsController;
}

export function RenameProjectDialog({ controller }: RenameProjectDialogProps) {
  const {
    openDialog,
    target,
    name,
    slug,
    isSubmitting,
    setName,
    close,
    submitRename,
  } = controller;
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitRename();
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
          <Button type="submit" form={FORM_ID} disabled={!slug || isSubmitting}>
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
      </form>
    </EditorDialog>
  );
}
