import { Prisma } from "@/app/generated/prisma/client";
import {
  errorResponse,
  notFoundResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import { MAX_CANVAS_BYTES, parseCanvasSnapshot } from "@/lib/canvas-snapshot";
import { readCanvasBlob, writeCanvasBlob } from "@/lib/canvas-storage";
import { getCurrentIdentity, getProjectAccess } from "@/lib/project-access";
import { prisma } from "@/lib/prisma";

type Context = RouteContext<"/api/projects/[projectId]/canvas">;

/**
 * Load the saved canvas. Owner or collaborator.
 * → `{ canvas: { nodes, edges } | null }` (`null` when nothing is saved yet).
 */
export async function GET(_request: Request, ctx: Context) {
  const identity = await getCurrentIdentity();
  if (!identity) return unauthorizedResponse();

  const { projectId } = await ctx.params;

  // Missing and inaccessible projects both return 404 so IDs can't be probed.
  const project = await getProjectAccess(projectId, identity);
  if (!project) return notFoundResponse();

  const record = await prisma.project.findUnique({
    where: { id: projectId },
    select: { canvasJsonPath: true },
  });
  const url = record?.canvasJsonPath;
  if (!url) return Response.json({ canvas: null });

  let text: string | null;
  try {
    text = await readCanvasBlob(url);
  } catch (error) {
    console.error(`Failed to read canvas blob for ${projectId}`, error);
    return errorResponse(502, "Couldn't load the saved canvas");
  }
  if (text === null) return Response.json({ canvas: null });

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = null;
  }
  const canvas = parseCanvasSnapshot(parsed);
  if (!canvas) {
    // Treat an unreadable blob as "nothing saved" so the next autosave
    // replaces it instead of blocking the editor.
    console.error(`Saved canvas blob for ${projectId} is not a valid canvas`);
  }
  return Response.json({ canvas });
}

/**
 * Save the canvas. Owner or collaborator (both edit the canvas).
 * Body: `{ nodes, edges }`. Uploads the JSON to Vercel Blob and stores the
 * blob URL on the project → `{ savedAt }`.
 */
export async function PUT(request: Request, ctx: Context) {
  const identity = await getCurrentIdentity();
  if (!identity) return unauthorizedResponse();

  const { projectId } = await ctx.params;

  const project = await getProjectAccess(projectId, identity);
  if (!project) return notFoundResponse();

  const text = await request.text();
  if (Buffer.byteLength(text) > MAX_CANVAS_BYTES) {
    return errorResponse(413, "Canvas is too large to save");
  }

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return errorResponse(400, "Request body must be valid JSON");
  }
  const canvas = parseCanvasSnapshot(body);
  if (!canvas) {
    return errorResponse(400, "Body must be `{ nodes: [], edges: [] }`");
  }

  let url: string;
  try {
    url = await writeCanvasBlob(projectId, JSON.stringify(canvas));
  } catch (error) {
    console.error(`Failed to write canvas blob for ${projectId}`, error);
    return errorResponse(502, "Couldn't save the canvas");
  }

  try {
    const updated = await prisma.project.update({
      where: { id: projectId },
      data: { canvasJsonPath: url },
      select: { updatedAt: true },
    });
    return Response.json({ savedAt: updated.updatedAt.toISOString() });
  } catch (error) {
    // The project was deleted between the access check and the write.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return notFoundResponse();
    }
    throw error;
  }
}
