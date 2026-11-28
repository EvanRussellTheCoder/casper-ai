"use client";

import { useState } from "react";

import { MOCK_PROJECTS } from "@/lib/mock-projects";
import { slugify } from "@/lib/slug";
import type { Project } from "@/types/project";

export type ProjectDialogKind = "create" | "rename" | "delete";

export interface ProjectDialogsController {
  projects: Project[];
  /** The open dialog, or `null` when none is open. */
  openDialog: ProjectDialogKind | null;
  /**
   * Project targeted by the Rename or Delete dialog. Kept after closing so
   * the dialog content stays stable during its exit animation.
   */
  target: Project | null;
  /** Value of the name input in the Create and Rename dialogs. */
  name: string;
  /** Slug derived from `name`. */
  slug: string;
  isSubmitting: boolean;
  setName: (name: string) => void;
  openCreate: () => void;
  openRename: (project: Project) => void;
  openDelete: (project: Project) => void;
  close: () => void;
  submitCreate: () => void;
  submitRename: () => void;
  submitDelete: () => void;
}

/**
 * Owns project dialog state (which dialog is open, and for which project),
 * the name form state, and submission state.
 *
 * Mutations only change in-memory mock data; nothing is persisted.
 */
export function useProjectDialogs(): ProjectDialogsController {
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS);
  const [openDialog, setOpenDialog] = useState<ProjectDialogKind | null>(null);
  const [target, setTarget] = useState<Project | null>(null);
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const slug = slugify(name);

  function close() {
    if (isSubmitting) return;
    setOpenDialog(null);
  }

  function openCreate() {
    setName("");
    setTarget(null);
    setOpenDialog("create");
  }

  function openRename(project: Project) {
    setName(project.name);
    setTarget(project);
    setOpenDialog("rename");
  }

  function openDelete(project: Project) {
    setTarget(project);
    setOpenDialog("delete");
  }

  /** Runs a mock mutation with loading state, then closes the dialog. */
  function submit(mutate: () => void) {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      mutate();
      setOpenDialog(null);
    } finally {
      setIsSubmitting(false);
    }
  }

  function submitCreate() {
    if (openDialog !== "create" || !slug) return;
    const project: Project = {
      id: crypto.randomUUID(),
      name: name.trim(),
      slug,
      role: "owner",
    };
    submit(() => setProjects((current) => [...current, project]));
  }

  function submitRename() {
    if (openDialog !== "rename" || !target || !slug) return;
    const { id } = target;
    const renamed = { name: name.trim(), slug };
    submit(() =>
      setProjects((current) =>
        current.map((project) =>
          project.id === id ? { ...project, ...renamed } : project
        )
      )
    );
  }

  function submitDelete() {
    if (openDialog !== "delete" || !target) return;
    const { id } = target;
    submit(() =>
      setProjects((current) => current.filter((project) => project.id !== id))
    );
  }

  return {
    projects,
    openDialog,
    target,
    name,
    slug,
    isSubmitting,
    setName,
    openCreate,
    openRename,
    openDelete,
    close,
    submitCreate,
    submitRename,
    submitDelete,
  };
}
