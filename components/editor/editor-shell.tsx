"use client";

import { useState, type ReactNode } from "react";

import { EditorNavbar } from "@/components/editor/editor-navbar";
import { ProjectDialogsProvider } from "@/components/editor/project-dialogs-provider";
import { ProjectSidebar } from "@/components/editor/project-sidebar";
import { cn } from "@/lib/utils";

interface EditorShellProps {
  /** Server-rendered project lists for the sidebar. */
  projectLists: ReactNode;
  children: ReactNode;
}

/**
 * Editor chrome: navbar on top, floating project sidebar, and the editor
 * content area below. Owns the sidebar open/closed state and provides
 * project actions to the sidebar and editor pages.
 */
export function EditorShell({ projectLists, children }: EditorShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <ProjectDialogsProvider>
      <div className="flex h-screen flex-col overflow-hidden bg-base">
        <EditorNavbar
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
        />
        {/* Mobile-only scrim: tapping outside the sidebar closes it. */}
        <div
          aria-hidden
          onClick={closeSidebar}
          className={cn(
            "fixed inset-x-0 top-12 bottom-0 z-30 bg-base/70 transition-opacity duration-200 md:hidden",
            isSidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
          )}
        />
        <ProjectSidebar
          isOpen={isSidebarOpen}
          onClose={closeSidebar}
          projectLists={projectLists}
        />
        <main className="relative min-h-0 flex-1">{children}</main>
      </div>
    </ProjectDialogsProvider>
  );
}
