/**
 * A project collaborator as the share dialog sees it. Stored by email only;
 * `name` and `imageUrl` come from Clerk and are `null` when no Clerk user
 * has that email.
 */
export interface Collaborator {
  id: string;
  email: string;
  name: string | null;
  imageUrl: string | null;
}
