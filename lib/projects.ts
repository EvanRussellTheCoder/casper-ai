import { prisma } from "@/lib/prisma";
import { getCurrentIdentity } from "@/lib/project-access";
import type { Project } from "@/types/project";

export interface EditorProjects {
  /** Projects the current user owns, newest first. */
  owned: Project[];
  /** Projects the current user collaborates on (matched by primary email), newest first. */
  shared: Project[];
}

const projectSelect = { id: true, name: true } as const;

/**
 * Loads the projects shown in the editor sidebar for the signed-in user.
 * Returns empty lists when signed out. Uses the same identity as
 * `getProjectAccess`, so every listed project can be opened.
 */
export async function getEditorProjects(): Promise<EditorProjects> {
  const identity = await getCurrentIdentity();
  if (!identity) return { owned: [], shared: [] };

  const { userId, primaryEmail } = identity;

  const [owned, shared] = await Promise.all([
    prisma.project.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "desc" },
      select: projectSelect,
    }),
    primaryEmail === null
      ? Promise.resolve([])
      : prisma.project.findMany({
          where: {
            ownerId: { not: userId },
            collaborators: { some: { email: primaryEmail } },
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
