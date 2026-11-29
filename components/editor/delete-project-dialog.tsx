"use client";

import { DialogError } from "@/components/editor/dialog-error";
import { EditorDialog } from "@/components/editor/editor-dialog";
import { Button } from "@/components/ui/button";
import type { ProjectActionsController } from "@/hooks/use-project-actions";

interface DeleteProjectDialogProps {
  controller: ProjectActionsController;
}

export function DeleteProjectDialog({ controller }: DeleteProjectDialogProps) {
  const { openDialog, target, isSubmitting, error, close, submitDelete } =
    controller;

  return (
    <EditorDialog
      open={openDialog === "delete"}
      onOpenChange={(open) => !open && close()}
      title="Delete project"
      description={
        target
          ? `“${target.name}” will be permanently deleted. This cannot be undone.`
          : undefined
      }
      footer={
        <>
          <Button variant="ghost" onClick={close} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => void submitDelete()}
            disabled={isSubmitting}
          >
            Delete
          </Button>
        </>
      }
    >
      <DialogError message={error} />
    </EditorDialog>
  );
}
