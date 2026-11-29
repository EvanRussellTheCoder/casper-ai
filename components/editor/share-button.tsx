"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";

import { ShareDialog } from "@/components/editor/share-dialog";
import { Button } from "@/components/ui/button";
import { useCollaborators } from "@/hooks/use-collaborators";
import type { Project } from "@/types/project";

interface ShareButtonProps {
  project: Project;
}

/** Navbar `Share` button; opens the share dialog and loads collaborators. */
export function ShareButton({ project }: ShareButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const controller = useCollaborators(project.id);

  function openDialog() {
    setIsOpen(true);
    void controller.load();
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={openDialog}>
        <Share2 data-icon="inline-start" />
        Share
      </Button>
      <ShareDialog
        project={project}
        open={isOpen}
        onOpenChange={setIsOpen}
        controller={controller}
      />
    </>
  );
}
