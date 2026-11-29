"use client";

import { useProjectActionsContext } from "@/components/editor/project-dialogs-provider";
import { ProjectListItem } from "@/components/editor/project-list-item";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Project } from "@/types/project";

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-surface-border px-4 py-10 text-center text-sm text-copy-muted">
      {message}
    </div>
  );
}

interface ProjectListProps {
  projects: Project[];
  emptyMessage: string;
}

function ProjectList({ projects, emptyMessage }: ProjectListProps) {
  const { openRename, openDelete } = useProjectActionsContext();

  if (projects.length === 0) return <EmptyState message={emptyMessage} />;

  return (
    <ul className="flex flex-col gap-0.5">
      {projects.map((project) => (
        <ProjectListItem
          key={project.id}
          project={project}
          onRename={openRename}
          onDelete={openDelete}
        />
      ))}
    </ul>
  );
}

interface ProjectTabsProps {
  ownedProjects: Project[];
  sharedProjects: Project[];
}

/** My Projects / Shared tabs in the sidebar, fed by server-fetched lists. */
export function ProjectTabs({ ownedProjects, sharedProjects }: ProjectTabsProps) {
  return (
    <Tabs
      defaultValue="my-projects"
      className="min-h-0 flex-1 overflow-y-auto px-4"
    >
      <TabsList className="w-full">
        <TabsTrigger value="my-projects">My Projects</TabsTrigger>
        <TabsTrigger value="shared">Shared</TabsTrigger>
      </TabsList>
      <TabsContent value="my-projects" className="py-2">
        <ProjectList projects={ownedProjects} emptyMessage="No projects yet." />
      </TabsContent>
      <TabsContent value="shared" className="py-2">
        <ProjectList
          projects={sharedProjects}
          emptyMessage="No shared projects yet."
        />
      </TabsContent>
    </Tabs>
  );
}

/** Placeholder shown while the project lists stream in. */
export function ProjectTabsFallback() {
  return (
    <div className="min-h-0 flex-1 px-4 py-2 text-sm text-copy-muted">
      Loading projects…
    </div>
  );
}
