import { Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";

interface AiSidebarProps {
  isOpen: boolean;
}

/** Right-hand placeholder for the future AI chat. Collapses to zero width when closed. */
export function AiSidebar({ isOpen }: AiSidebarProps) {
  return (
    <aside
      aria-label="AI assistant"
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={cn(
        "flex shrink-0 flex-col overflow-hidden border-surface-border bg-surface transition-[width] duration-200 ease-out",
        isOpen ? "w-80 border-l" : "w-0"
      )}
    >
      <div className="flex w-80 items-center gap-2 px-4 py-3">
        <Sparkles className="size-4 text-ai-text" />
        <h2 className="text-sm font-medium text-copy-primary">AI Assistant</h2>
      </div>
      <div className="flex w-80 flex-1 items-center justify-center px-6 text-center text-sm text-copy-muted">
        AI chat coming soon
      </div>
    </aside>
  );
}
