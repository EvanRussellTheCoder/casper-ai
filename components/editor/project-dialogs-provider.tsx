"use client";

import { createContext, use, type ReactNode } from "react";

import { CreateProjectDialog } from "@/components/editor/create-project-dialog";
import { DeleteProjectDialog } from "@/components/editor/delete-project-dialog";
import { RenameProjectDialog } from "@/components/editor/rename-project-dialog";
import {
  useProjectDialogs,
  type ProjectDialogsController,
} from "@/hooks/use-project-dialogs";

const ProjectDialogsContext = createContext<ProjectDialogsController | null>(
  null
);

interface ProjectDialogsProviderProps {
  children: ReactNode;
}

/**
 * Shares project dialog state across the editor (home screen and sidebar)
 * and renders the Create, Rename, and Delete dialogs once.
 */
export function ProjectDialogsProvider({
  children,
}: ProjectDialogsProviderProps) {
  const controller = useProjectDialogs();

  return (
    <ProjectDialogsContext value={controller}>
      {children}
      <CreateProjectDialog controller={controller} />
      <RenameProjectDialog controller={controller} />
      <DeleteProjectDialog controller={controller} />
    </ProjectDialogsContext>
  );
}

export function useProjectDialogsContext(): ProjectDialogsController {
  const controller = use(ProjectDialogsContext);
  if (!controller) {
    throw new Error(
      "useProjectDialogsContext must be used within ProjectDialogsProvider"
    );
  }
  return controller;
}
