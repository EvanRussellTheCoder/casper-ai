import { cn } from "@/lib/utils";
import type { AiChatMessage as AiChatMessageData } from "@/types/ai-chat";

interface AiChatMessageProps {
  message: AiChatMessageData;
}

/** One chat bubble: user messages on the right, assistant messages on the left. */
export function AiChatMessage({ message }: AiChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex", isUser ? "justify-end" : "justify-start")}>
      <p
        className={cn(
          "max-w-[85%] rounded-xl px-3 py-2 text-sm whitespace-pre-wrap break-words",
          isUser
            ? "border-2 border-brand/50 bg-accent-dim text-copy-primary"
            : "border border-surface-border bg-elevated text-ai-text",
        )}
      >
        {message.content}
      </p>
    </div>
  );
}
