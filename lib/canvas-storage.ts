import "server-only";

import { get, put } from "@vercel/blob";

/**
 * Canvas JSON lives in Vercel Blob; Prisma only stores the blob URL
 * (`Project.canvasJsonPath`). The store is private, so blobs are only
 * readable server-side with `BLOB_READ_WRITE_TOKEN`.
 */
const BLOB_ACCESS = "private";

/**
 * One blob per project (`canvas/{projectId}.json`, per
 * `architecture-context.md`), overwritten on every save (no stale copies).
 */
function canvasPathname(projectId: string): string {
  return `canvas/${projectId}.json`;
}

/** Uploads the canvas JSON and returns the blob URL to store on the project. */
export async function writeCanvasBlob(
  projectId: string,
  json: string,
): Promise<string> {
  const blob = await put(canvasPathname(projectId), json, {
    access: BLOB_ACCESS,
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  return blob.url;
}

/**
 * Reads a saved canvas blob as text, bypassing the CDN cache so the latest
 * save is returned. `null` when the blob no longer exists.
 */
export async function readCanvasBlob(url: string): Promise<string | null> {
  const result = await get(url, { access: BLOB_ACCESS, useCache: false });
  if (!result || result.statusCode !== 200) return null;
  return new Response(result.stream).text();
}
