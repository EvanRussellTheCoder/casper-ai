"use client";

import type { ReactNode } from "react";
import { Plus, X } from "lucide-react";

import { useProjectActionsContext } from "@/components/editor/project-dialogs-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ProjectSidebarProps {
  isOpen: boolean;
  onClose?: () => void;
  /** Project lists, rendered on the server and passed in as a slot. */
  projectLists: ReactNode;
}

export function ProjectSidebar({
  isOpen,
  onClose,
  projectLists,
}: ProjectSidebarProps) {
  const { openCreate } = useProjectActionsContext();

  return (
    <aside
      aria-label="Projects"
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={cn(
        "fixed top-12 bottom-0 left-0 z-40 flex w-72 flex-col border-r border-surface-border bg-surface shadow-2xl transition-transform duration-200 ease-out",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <div className="flex items-center justify-between px-4 py-3">
        <h2 className="text-sm font-medium text-copy-primary">Projects</h2>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Close sidebar"
          className="text-copy-muted hover:text-copy-primary"
        >
          <X />
        </Button>
      </div>

      {projectLists}

      <div className="border-t border-surface-border p-4">
        <Button className="w-full" onClick={openCreate}>
          <Plus data-icon="inline-start" />
          New Project
        </Button>
      </div>
    </aside>
  );
}
