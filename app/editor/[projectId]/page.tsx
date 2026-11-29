import { Suspense } from "react";
import { notFound } from "next/navigation";

import { getAccessibleProject } from "@/lib/projects";

interface WorkspaceProps {
  params: Promise<{ projectId: string }>;
}

/**
 * Placeholder workspace: confirms the user can access the project and shows
 * its name. The Liveblocks canvas (room ID = project ID) is not built yet.
 */
async function Workspace({ params }: WorkspaceProps) {
  const { projectId } = await params;
  const project = await getAccessibleProject(projectId);
  if (!project) notFound();

  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
      <h1 className="text-xl font-medium text-copy-primary">{project.name}</h1>
      <p className="font-mono text-xs text-copy-muted">{project.id}</p>
    </div>
  );
}

export default function WorkspacePage({
  params,
}: PageProps<"/editor/[projectId]">) {
  return (
    <Suspense>
      <Workspace params={params} />
    </Suspense>
  );
}
