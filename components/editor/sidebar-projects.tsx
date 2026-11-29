import { ProjectTabs } from "@/components/editor/project-tabs";
import { getEditorProjects } from "@/lib/projects";

/**
 * Server component: loads the signed-in user's owned and shared projects
 * and passes both lists to the sidebar tabs. Render inside `<Suspense>`.
 */
export async function SidebarProjects() {
  const { owned, shared } = await getEditorProjects();
  return <ProjectTabs ownedProjects={owned} sharedProjects={shared} />;
}
