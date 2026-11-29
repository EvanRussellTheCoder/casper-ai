import { Suspense } from "react";

import { EditorShell } from "@/components/editor/editor-shell";
import { ProjectTabsFallback } from "@/components/editor/project-tabs";
import { SidebarProjects } from "@/components/editor/sidebar-projects";

/**
 * Projects are fetched on the server here (not in the page) because the
 * sidebar is part of the shared editor chrome, shown on the home screen and
 * in every workspace.
 */
export default function EditorLayout({ children }: LayoutProps<"/editor">) {
  return (
    <EditorShell
      projectLists={
        <Suspense fallback={<ProjectTabsFallback />}>
          <SidebarProjects />
        </Suspense>
      }
    >
      {children}
    </EditorShell>
  );
}
