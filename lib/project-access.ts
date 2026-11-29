import { auth, currentUser } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";
import type { Project } from "@/types/project";

export type OwnershipCheck = "owner" | "forbidden" | "not-found";

/** The signed-in Clerk user, as used for project access checks. */
export interface CurrentIdentity {
  userId: string;
  /** Primary email address, lowercased; `null` if the user has none. */
  primaryEmail: string | null;
}

/** Returns the signed-in user's Clerk ID and primary email, or `null` when signed out. */
export async function getCurrentIdentity(): Promise<CurrentIdentity | null> {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await currentUser();
  const primaryEmail =
    user?.primaryEmailAddress?.emailAddress.toLowerCase() ?? null;

  return { userId, primaryEmail };
}

/**
 * Loads a project if `identity` owns it or is a collaborator on it (matched
 * by primary email). Returns `null` when the project does not exist or the
 * user has no access, so callers cannot tell the two apart.
 */
export async function getProjectAccess(
  projectId: string,
  identity: CurrentIdentity,
): Promise<Project | null> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true, name: true, ownerId: true },
  });
  if (!project) return null;

  if (project.ownerId === identity.userId) {
    return { id: project.id, name: project.name, role: "owner" };
  }

  if (!identity.primaryEmail) return null;

  const collaborator = await prisma.projectCollaborator.findUnique({
    where: {
      projectId_email: { projectId, email: identity.primaryEmail },
    },
    select: { id: true },
  });
  return collaborator
    ? { id: project.id, name: project.name, role: "collaborator" }
    : null;
}

/** Checks whether `userId` owns the project before any mutation runs. */
export async function checkProjectOwnership(
  projectId: string,
  userId: string,
): Promise<OwnershipCheck> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { ownerId: true },
  });

  if (!project) return "not-found";
  return project.ownerId === userId ? "owner" : "forbidden";
}
