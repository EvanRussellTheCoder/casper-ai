import { prisma } from "@/lib/prisma";

export type OwnershipCheck = "owner" | "forbidden" | "not-found";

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
