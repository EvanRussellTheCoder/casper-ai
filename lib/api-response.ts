/** Consistent JSON error shape for API routes: `{ error: string }`. */
export function errorResponse(status: number, message: string): Response {
  return Response.json({ error: message }, { status });
}

export const unauthorizedResponse = () => errorResponse(401, "Unauthorized");
export const forbiddenResponse = () => errorResponse(403, "Forbidden");
export const notFoundResponse = () => errorResponse(404, "Not found");
export const conflictResponse = (message: string) =>
  errorResponse(409, message);
