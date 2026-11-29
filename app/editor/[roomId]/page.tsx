import { Suspense } from "react";
import { redirect } from "next/navigation";

import { AccessDenied } from "@/components/editor/access-denied";
import { CanvasPlaceholder } from "@/components/editor/canvas-placeholder";
import { EditorShell } from "@/components/editor/editor-shell";
import { SidebarProjectLists } from "@/components/editor/sidebar-projects";
import { getCurrentIdentity, getProjectAccess } from "@/lib/project-access";

interface WorkspaceProps {
  params: Promise<{ roomId: string }>;
}

/**
 * Checks access before rendering anything project-specific: signed-out
 * users go to sign-in; missing projects and users who are neither owner nor
 * collaborator see `AccessDenied`. The room ID is the project ID.
 */
async function Workspace({ params }: WorkspaceProps) {
  const identity = await getCurrentIdentity();
  if (!identity) redirect("/sign-in");

  const { roomId } = await params;
  const project = await getProjectAccess(roomId, identity);
  if (!project) return <AccessDenied />;

  return (
    <EditorShell project={project} projectLists={<SidebarProjectLists />}>
      <CanvasPlaceholder />
    </EditorShell>
  );
}

export default function WorkspacePage({
  params,
}: PageProps<"/editor/[roomId]">) {
  return (
    <Suspense fallback={<div className="h-screen bg-base" />}>
      <Workspace params={params} />
    </Suspense>
  );
}
