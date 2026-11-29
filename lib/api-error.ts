/** Reads `{ error }` from a failed API response, with a fallback message. */
export async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "string"
    ) {
      return body.error;
    }
  } catch {
    // Non-JSON body; use the fallback below.
  }
  return `Request failed (${response.status})`;
}
