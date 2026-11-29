"use client";

import { createContext, use, type ReactNode } from "react";

import { CreateProjectDialog } from "@/components/editor/create-project-dialog";
import { DeleteProjectDialog } from "@/components/editor/delete-project-dialog";
import { RenameProjectDialog } from "@/components/editor/rename-project-dialog";
import {
  useProjectActions,
  type ProjectActionsController,
} from "@/hooks/use-project-actions";

const ProjectActionsContext = createContext<ProjectActionsController | null>(
  null
);

interface ProjectDialogsProviderProps {
  children: ReactNode;
}

/**
 * Shares project actions across the editor (home screen and sidebar)
 * and renders the Create, Rename, and Delete dialogs once.
 */
export function ProjectDialogsProvider({
  children,
}: ProjectDialogsProviderProps) {
  const controller = useProjectActions();

  return (
    <ProjectActionsContext value={controller}>
      {children}
      <CreateProjectDialog controller={controller} />
      <RenameProjectDialog controller={controller} />
      <DeleteProjectDialog controller={controller} />
    </ProjectActionsContext>
  );
}

export function useProjectActionsContext(): ProjectActionsController {
  const controller = use(ProjectActionsContext);
  if (!controller) {
    throw new Error(
      "useProjectActionsContext must be used within ProjectDialogsProvider"
    );
  }
  return controller;
}
