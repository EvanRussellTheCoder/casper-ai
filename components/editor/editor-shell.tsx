"use client";

import { useState, type ReactNode } from "react";

import { AiSidebar } from "@/components/editor/ai-sidebar";
import { CanvasSaveProvider } from "@/components/editor/canvas-save-provider";
import { EditorNavbar } from "@/components/editor/editor-navbar";
import { ProjectDialogsProvider } from "@/components/editor/project-dialogs-provider";
import { ProjectSidebar } from "@/components/editor/project-sidebar";
import { TemplateImportProvider } from "@/components/editor/template-import-provider";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/project";

interface EditorShellProps {
  /** Server-rendered project lists for the sidebar. */
  projectLists: ReactNode;
  /**
   * The open workspace's project. When set, the navbar shows its name with
   * Share and AI sidebar actions, and the AI sidebar is rendered on the right.
   */
  project?: Project;
  children: ReactNode;
}

/**
 * Editor chrome: navbar on top, floating project sidebar, and the editor
 * content area below (plus the AI sidebar inside a workspace). Owns the
 * sidebar open/closed state and provides project actions to the sidebar
 * and editor pages.
 */
export function EditorShell({
  projectLists,
  project,
  children,
}: EditorShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAiSidebarOpen, setIsAiSidebarOpen] = useState(false);
  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <ProjectDialogsProvider>
      <TemplateImportProvider>
        <CanvasSaveProvider>
          <div className="flex h-screen flex-col overflow-hidden bg-base">
            <EditorNavbar
              isSidebarOpen={isSidebarOpen}
              onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
              workspace={
                project
                  ? {
                      project,
                      isAiSidebarOpen,
                      onToggleAiSidebar: () =>
                        setIsAiSidebarOpen((open) => !open),
                    }
                  : undefined
              }
            />
            {/* Mobile-only scrim: tapping outside the sidebar closes it. */}
            <div
              aria-hidden
              onClick={closeSidebar}
              className={cn(
                "fixed inset-x-0 top-12 bottom-0 z-30 bg-base/70 transition-opacity duration-200 md:hidden",
                isSidebarOpen ? "opacity-100" : "pointer-events-none opacity-0",
              )}
            />
            <ProjectSidebar
              isOpen={isSidebarOpen}
              onClose={closeSidebar}
              projectLists={projectLists}
            />
            <div className="flex min-h-0 flex-1">
              <main className="relative min-w-0 flex-1">{children}</main>
            </div>
            {project ? (
              <AiSidebar
                isOpen={isAiSidebarOpen}
                onClose={() => setIsAiSidebarOpen(false)}
              />
            ) : null}
          </div>
        </CanvasSaveProvider>
      </TemplateImportProvider>
    </ProjectDialogsProvider>
  );
}
