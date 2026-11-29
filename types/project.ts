/** The current user's relationship to a project. */
export type ProjectRole = "owner" | "collaborator";

/**
 * A project as the editor UI sees it. `id` is also the Liveblocks room ID.
 */
export interface Project {
  id: string;
  name: string;
  role: ProjectRole;
}
