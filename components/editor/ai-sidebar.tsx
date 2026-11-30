"use client";

import { Bot, X } from "lucide-react";

import { AiArchitectTab } from "@/components/editor/ai-architect-tab";
import { AiSpecsTab } from "@/components/editor/ai-specs-tab";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface AiSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const TAB_TRIGGER_CLASS =
  "h-full flex-none rounded-full px-4 text-copy-muted hover:text-copy-primary data-active:bg-ai data-active:text-white dark:data-active:border-transparent dark:data-active:bg-ai dark:data-active:text-white";

/**
 * Floating AI workspace panel on the right of the editor. Open state is owned
 * by the parent; the panel slides in from the right and is inert when closed.
 */
export function AiSidebar({ isOpen, onClose }: AiSidebarProps) {
  return (
    <aside
      aria-label="AI workspace"
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={cn(
        "fixed top-14 right-2 bottom-2 z-40 flex w-[26rem] max-w-[calc(100vw-1rem)] flex-col overflow-hidden rounded-3xl border border-surface-border bg-base/95 shadow-2xl backdrop-blur-sm transition-transform duration-300 ease-out",
        isOpen ? "translate-x-0" : "translate-x-[calc(100%+1rem)]",
      )}
    >
      <header className="flex items-center gap-3 border-b border-surface-border px-5 py-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-subtle text-ai-text">
          <Bot className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-medium text-copy-primary">
            AI Workspace
          </h2>
          <p className="truncate text-sm text-copy-muted">
            Collaborate with Ghost AI
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Close AI workspace"
          className="text-copy-muted hover:text-copy-primary"
        >
          <X />
        </Button>
      </header>

      <Tabs defaultValue="architect" className="min-h-0 flex-1 gap-0">
        <div className="px-5 pt-4">
          <TabsList className="h-10 rounded-full bg-surface p-1">
            <TabsTrigger value="architect" className={TAB_TRIGGER_CLASS}>
              AI Architect
            </TabsTrigger>
            <TabsTrigger value="specs" className={TAB_TRIGGER_CLASS}>
              Specs
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="architect" className="flex min-h-0 flex-col">
          <AiArchitectTab />
        </TabsContent>
        <TabsContent value="specs" className="min-h-0">
          <AiSpecsTab />
        </TabsContent>
      </Tabs>
    </aside>
  );
}
