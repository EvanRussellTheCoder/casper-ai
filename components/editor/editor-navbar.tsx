"use client";

import { UserButton } from "@clerk/nextjs";
import { PanelLeftClose, PanelLeftOpen, Sparkles } from "lucide-react";

import { ShareButton } from "@/components/editor/share-button";
import { TemplatesButton } from "@/components/editor/templates-button";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/project";

/** Workspace-only navbar content: the open project's name and its actions. */
export interface WorkspaceNavbarProps {
  project: Project;
  isAiSidebarOpen: boolean;
  onToggleAiSidebar: () => void;
}

interface EditorNavbarProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  /** Set inside a project workspace; omitted on the editor home screen. */
  workspace?: WorkspaceNavbarProps;
}

export function EditorNavbar({
  isSidebarOpen,
  onToggleSidebar,
  workspace,
}: EditorNavbarProps) {
  const ToggleIcon = isSidebarOpen ? PanelLeftClose : PanelLeftOpen;

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-surface-border bg-surface px-3">
      <div className="flex flex-1 items-center gap-2">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
          aria-expanded={isSidebarOpen}
          className="text-copy-muted hover:text-copy-primary"
        >
          <ToggleIcon />
        </Button>
      </div>

      <div className="flex min-w-0 flex-1 items-center justify-center">
        {workspace ? (
          <h1 className="truncate text-sm font-medium text-copy-primary">
            {workspace.project.name}
          </h1>
        ) : null}
      </div>

      <div className="flex flex-1 items-center justify-end gap-2">
        {workspace ? (
          <>
            <TemplatesButton />
            <ShareButton project={workspace.project} />
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={workspace.onToggleAiSidebar}
              aria-label={
                workspace.isAiSidebarOpen
                  ? "Close AI sidebar"
                  : "Open AI sidebar"
              }
              aria-expanded={workspace.isAiSidebarOpen}
              className={cn(
                "text-copy-muted hover:text-copy-primary",
                workspace.isAiSidebarOpen && "text-ai-text"
              )}
            >
              <Sparkles />
            </Button>
          </>
        ) : null}
        <UserButton />
      </div>
    </header>
  );
}
