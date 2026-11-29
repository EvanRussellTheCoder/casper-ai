import { EditorHome } from "@/components/editor/editor-home";
import { EditorShell } from "@/components/editor/editor-shell";
import { SidebarProjectLists } from "@/components/editor/sidebar-projects";

export default function EditorPage() {
  return (
    <EditorShell projectLists={<SidebarProjectLists />}>
      <EditorHome />
    </EditorShell>
  );
}
