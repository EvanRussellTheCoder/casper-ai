import { auth, currentUser } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";
import type { Project } from "@/types/project";

export interface EditorProjects {
  /** Projects the current user owns, newest first. */
  owned: Project[];
  /** Projects the current user collaborates on (matched by email), newest first. */
  shared: Project[];
}

const projectSelect = { id: true, name: true } as const;

/** The current user's email addresses, lowercased for collaborator matching. */
async function getCurrentUserEmails(): Promise<string[]> {
  const user = await currentUser();
  if (!user) return [];
  return user.emailAddresses.map((email) =>
    email.emailAddress.toLowerCase(),
  );
}

/**
 * Loads the projects shown in the editor sidebar for the signed-in user.
 * Returns empty lists when signed out.
 */
export async function getEditorProjects(): Promise<EditorProjects> {
  const { userId } = await auth();
  if (!userId) return { owned: [], shared: [] };

  const emails = await getCurrentUserEmails();

  const [owned, shared] = await Promise.all([
    prisma.project.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "desc" },
      select: projectSelect,
    }),
    emails.length === 0
      ? Promise.resolve([])
      : prisma.project.findMany({
          where: {
            ownerId: { not: userId },
            collaborators: { some: { email: { in: emails } } },
          },
          orderBy: { createdAt: "desc" },
          select: projectSelect,
        }),
  ]);

  return {
    owned: owned.map((project) => ({ ...project, role: "owner" })),
    shared: shared.map((project) => ({ ...project, role: "collaborator" })),
  };
}

/**
 * Loads one project if the signed-in user owns it or collaborates on it.
 * Returns `null` when it does not exist or the user has no access.
 */
export async function getAccessibleProject(
  projectId: string,
): Promise<Project | null> {
  const { userId } = await auth();
  if (!userId) return null;

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { ...projectSelect, ownerId: true },
  });
  if (!project) return null;

  if (project.ownerId === userId) {
    return { id: project.id, name: project.name, role: "owner" };
  }

  const emails = await getCurrentUserEmails();
  if (emails.length === 0) return null;

  const collaborator = await prisma.projectCollaborator.findFirst({
    where: { projectId, email: { in: emails } },
    select: { id: true },
  });
  return collaborator
    ? { id: project.id, name: project.name, role: "collaborator" }
    : null;
}
