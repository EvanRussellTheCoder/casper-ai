"use client";

import {
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";

import { cn } from "@/lib/utils";

const PLACEHOLDER = "Add label";

/** Shared by the display text and the textarea so both lay out identically. */
const TEXT_CLASSES =
  "col-start-1 row-start-1 m-0 w-full whitespace-pre-wrap break-words p-0 text-center text-sm leading-5";

interface NodeLabelProps {
  label: string;
  onChange: (label: string) => void;
}

/**
 * Centered node label. Double-clicking the label area opens a textarea over
 * the text; each keystroke calls `onChange`. Blur or `Escape` closes it.
 *
 * The textarea and the text share one grid cell, and the (invisible) text
 * keeps sizing the cell while editing, so opening the editor and typing
 * don't shift the layout.
 */
export function NodeLabel({ label, onChange }: NodeLabelProps) {
  const [isEditing, setIsEditing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const startEditing = (event: MouseEvent) => {
    // Keep the double-click from reaching React Flow (zoom on the pane).
    event.stopPropagation();
    setIsEditing(true);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.currentTarget.blur();
    }
  };

  const isEmpty = label.length === 0;

  return (
    <div
      className="flex size-full items-center justify-center"
      onDoubleClick={startEditing}
    >
      <div className="grid max-h-full w-full">
        <span
          aria-hidden={isEditing}
          className={cn(
            TEXT_CLASSES,
            isEditing ? "invisible" : !isEmpty && "line-clamp-3",
            !isEditing && isEmpty && "opacity-40",
          )}
        >
          {/* Trailing space keeps a final empty line measured. */}
          {isEditing ? `${label} ` : isEmpty ? PLACEHOLDER : label}
        </span>
        {isEditing && (
          <textarea
            ref={(element) => {
              if (!element || textareaRef.current === element) return;
              textareaRef.current = element;
              element.focus();
              element.setSelectionRange(element.value.length, element.value.length);
            }}
            value={label}
            placeholder={PLACEHOLDER}
            rows={1}
            aria-label="Node label"
            onChange={(event) => onChange(event.target.value)}
            onBlur={() => {
              textareaRef.current = null;
              setIsEditing(false);
            }}
            onKeyDown={handleKeyDown}
            className={cn(
              TEXT_CLASSES,
              // nodrag/nopan/nowheel: text interactions must not move the canvas.
              "nodrag nopan nowheel h-full resize-none overflow-hidden border-0 bg-transparent text-inherit outline-none placeholder:text-current placeholder:opacity-40",
            )}
          />
        )}
      </div>
    </div>
  );
}
