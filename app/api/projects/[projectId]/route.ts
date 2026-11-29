import { auth } from "@clerk/nextjs/server";

import { Prisma } from "@/app/generated/prisma/client";
import {
  errorResponse,
  forbiddenResponse,
  notFoundResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import { checkProjectOwnership } from "@/lib/project-access";
import { parseRenameProjectInput, readJsonObject } from "@/lib/project-input";
import { prisma } from "@/lib/prisma";

type Context = RouteContext<"/api/projects/[projectId]">;

/** Record vanished between the ownership check and the mutation. */
function isRecordNotFound(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2025"
  );
}

/** Rename a project. Owner only. */
export async function PATCH(request: Request, ctx: Context) {
  const { userId } = await auth();
  if (!userId) return unauthorizedResponse();

  const { projectId } = await ctx.params;

  const body = await readJsonObject(request);
  if (!body.ok) return errorResponse(400, body.error);

  const input = parseRenameProjectInput(body.value);
  if (!input.ok) return errorResponse(400, input.error);

  const access = await checkProjectOwnership(projectId, userId);
  if (access === "not-found") return notFoundResponse();
  if (access === "forbidden") return forbiddenResponse();

  try {
    const project = await prisma.project.update({
      where: { id: projectId, ownerId: userId },
      data: { name: input.value.name },
    });
    return Response.json({ project });
  } catch (error) {
    if (isRecordNotFound(error)) return notFoundResponse();
    throw error;
  }
}

/** Delete a project. Owner only. */
export async function DELETE(_request: Request, ctx: Context) {
  const { userId } = await auth();
  if (!userId) return unauthorizedResponse();

  const { projectId } = await ctx.params;

  const access = await checkProjectOwnership(projectId, userId);
  if (access === "not-found") return notFoundResponse();
  if (access === "forbidden") return forbiddenResponse();

  try {
    const project = await prisma.project.delete({
      where: { id: projectId, ownerId: userId },
    });
    return Response.json({ project });
  } catch (error) {
    if (isRecordNotFound(error)) return notFoundResponse();
    throw error;
  }
}
