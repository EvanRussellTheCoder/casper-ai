import { auth } from "@clerk/nextjs/server";

import { Prisma } from "@/app/generated/prisma/client";
import {
  conflictResponse,
  errorResponse,
  forbiddenResponse,
  notFoundResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import { parseInviteCollaboratorInput } from "@/lib/collaborator-input";
import { enrichCollaborators, listCollaborators } from "@/lib/collaborators";
import {
  checkProjectOwnership,
  getCurrentIdentity,
  getProjectAccess,
} from "@/lib/project-access";
import { readJsonObject } from "@/lib/project-input";
import { prisma } from "@/lib/prisma";

type Context = RouteContext<"/api/projects/[projectId]/collaborators">;

/** List collaborators. Owner or collaborator. */
export async function GET(_request: Request, ctx: Context) {
  const identity = await getCurrentIdentity();
  if (!identity) return unauthorizedResponse();

  const { projectId } = await ctx.params;

  // Missing and inaccessible projects both return 404 so IDs can't be probed.
  const project = await getProjectAccess(projectId, identity);
  if (!project) return notFoundResponse();

  const collaborators = await listCollaborators(projectId);
  return Response.json({ collaborators });
}

/** Invite a collaborator by email. Owner only. */
export async function POST(request: Request, ctx: Context) {
  const { userId } = await auth();
  if (!userId) return unauthorizedResponse();

  const { projectId } = await ctx.params;

  const body = await readJsonObject(request);
  if (!body.ok) return errorResponse(400, body.error);

  const input = parseInviteCollaboratorInput(body.value);
  if (!input.ok) return errorResponse(400, input.error);

  const access = await checkProjectOwnership(projectId, userId);
  if (access === "not-found") return notFoundResponse();
  if (access === "forbidden") return forbiddenResponse();

  const identity = await getCurrentIdentity();
  if (identity?.primaryEmail === input.value.email) {
    return errorResponse(400, "You already own this project");
  }

  try {
    const row = await prisma.projectCollaborator.create({
      data: { projectId, email: input.value.email },
      select: { id: true, email: true },
    });
    const [collaborator] = await enrichCollaborators([row]);
    return Response.json({ collaborator }, { status: 201 });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return conflictResponse("This person is already a collaborator");
    }
    throw error;
  }
}
