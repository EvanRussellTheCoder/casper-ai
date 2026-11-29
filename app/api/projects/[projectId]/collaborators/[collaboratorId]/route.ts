import { auth } from "@clerk/nextjs/server";

import { Prisma } from "@/app/generated/prisma/client";
import {
  forbiddenResponse,
  notFoundResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import { checkProjectOwnership } from "@/lib/project-access";
import { prisma } from "@/lib/prisma";

type Context = RouteContext<
  "/api/projects/[projectId]/collaborators/[collaboratorId]"
>;

/** Remove a collaborator. Owner only. */
export async function DELETE(_request: Request, ctx: Context) {
  const { userId } = await auth();
  if (!userId) return unauthorizedResponse();

  const { projectId, collaboratorId } = await ctx.params;

  const access = await checkProjectOwnership(projectId, userId);
  if (access === "not-found") return notFoundResponse();
  if (access === "forbidden") return forbiddenResponse();

  try {
    // Scoped to the project so a collaborator ID from another project 404s.
    const collaborator = await prisma.projectCollaborator.delete({
      where: { id: collaboratorId, projectId },
      select: { id: true, email: true },
    });
    return Response.json({ collaborator });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return notFoundResponse();
    }
    throw error;
  }
}
