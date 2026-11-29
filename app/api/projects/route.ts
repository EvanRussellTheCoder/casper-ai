import { auth } from "@clerk/nextjs/server";

import { Prisma } from "@/app/generated/prisma/client";
import {
  conflictResponse,
  errorResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { parseCreateProjectInput, readJsonObject } from "@/lib/project-input";

/** A client-supplied `id` collided with an existing project. */
function isUniqueConstraintError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

/** List the current user's projects, newest first. */
export async function GET() {
  const { userId } = await auth();
  if (!userId) return unauthorizedResponse();

  const projects = await prisma.project.findMany({
    where: { ownerId: userId },
    orderBy: { createdAt: "desc" },
  });

  return Response.json({ projects });
}

/** Create a project owned by the current user. */
export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return unauthorizedResponse();

  const body = await readJsonObject(request);
  if (!body.ok) return errorResponse(400, body.error);

  const input = parseCreateProjectInput(body.value);
  if (!input.ok) return errorResponse(400, input.error);

  try {
    const project = await prisma.project.create({
      data: { ownerId: userId, ...input.value },
    });
    return Response.json({ project }, { status: 201 });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return conflictResponse("A project with this ID already exists");
    }
    throw error;
  }
}
