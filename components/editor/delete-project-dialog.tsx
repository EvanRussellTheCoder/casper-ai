"use client";

import { EditorDialog } from "@/components/editor/editor-dialog";
import { Button } from "@/components/ui/button";
import type { ProjectDialogsController } from "@/hooks/use-project-dialogs";

interface DeleteProjectDialogProps {
  controller: ProjectDialogsController;
}

export function DeleteProjectDialog({ controller }: DeleteProjectDialogProps) {
  const { openDialog, target, isSubmitting, close, submitDelete } = controller;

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
            onClick={submitDelete}
            disabled={isSubmitting}
          >
            Delete
          </Button>
        </>
      }
    />
  );
}
