"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Bot, SendHorizontal } from "lucide-react";

import { AiChatMessage } from "@/components/editor/ai-chat-message";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import type { AiChatMessage as AiChatMessageData } from "@/types/ai-chat";

const STARTER_PROMPTS = [
  "Design an e-commerce backend",
  "Create a chat app architecture",
  "Build a CI/CD pipeline",
] as const;

const INPUT_MIN_HEIGHT_PX = 72;
const INPUT_MAX_HEIGHT_PX = 160;

/**
 * AI Architect tab: chat transcript (or empty state with starter prompts) and
 * the message input. UI only: sent messages are kept in local state and no
 * AI reply is generated yet.
 */
export function AiArchitectTab() {
  const [messages, setMessages] = useState<AiChatMessageData[]>([]);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // Grow the textarea with its content, between the min and max heights.
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.style.height = "auto";
    input.style.height = `${Math.min(
      Math.max(input.scrollHeight, INPUT_MIN_HEIGHT_PX),
      INPUT_MAX_HEIGHT_PX,
    )}px`;
  }, [draft]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  const submit = () => {
    const content = draft.trim();
    if (!content) return;
    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", content },
    ]);
    setDraft("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  const applyStarterPrompt = (prompt: string) => {
    setDraft(prompt);
    inputRef.current?.focus();
  };

  return (
    <>
      <ScrollArea className="min-h-0 flex-1">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center gap-5 px-5 py-12 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-subtle text-ai-text">
              <Bot className="size-7" />
            </div>
            <div className="space-y-2">
              <p className="text-lg font-medium text-copy-primary">
                Ghost AI Architect
              </p>
              <p className="text-sm text-copy-muted">
                Describe your system and I&apos;ll help you design the
                architecture.
              </p>
            </div>
            <div className="flex w-full flex-col gap-2 pt-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => applyStarterPrompt(prompt)}
                  className="w-full rounded-full bg-subtle px-5 py-3 text-left text-sm text-ai-text transition-colors hover:bg-ai/15 focus-visible:ring-2 focus-visible:ring-ai/50 focus-visible:outline-none"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 p-5">
            {messages.map((message) => (
              <AiChatMessage key={message.id} message={message} />
            ))}
            <div ref={endRef} />
          </div>
        )}
      </ScrollArea>

      <form
        onSubmit={handleSubmit}
        className="border-t border-surface-border p-4"
      >
        <div className="flex flex-col gap-2 rounded-2xl border border-surface-border bg-base p-3 transition-colors focus-within:border-ai/60">
          <Textarea
            ref={inputRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe your system..."
            aria-label="Message the AI Architect"
            rows={1}
            className="max-h-40 min-h-[72px] resize-none overflow-y-auto rounded-none border-0 bg-transparent p-0 text-copy-primary [field-sizing:fixed] placeholder:text-copy-faint focus-visible:ring-0 dark:bg-transparent"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-copy-faint">
              Shift+Enter for newline
            </span>
            <Button
              type="submit"
              size="sm"
              disabled={!draft.trim()}
              className="rounded-full bg-ai px-4 text-white hover:bg-ai/90"
            >
              <SendHorizontal data-icon="inline-start" />
              Send
            </Button>
          </div>
        </div>
      </form>
    </>
  );
}
