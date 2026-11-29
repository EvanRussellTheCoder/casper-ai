"use client";

import { useRef, type KeyboardEvent, type MouseEvent } from "react";

import { cn } from "@/lib/utils";

const PLACEHOLDER = "Add label";

/** Shared by the sizer text and the input so both measure identically. */
const TEXT_CLASSES =
  "col-start-1 row-start-1 m-0 whitespace-pre p-0 text-xs leading-4";

interface EdgeLabelProps {
  label: string;
  isEditing: boolean;
  onStartEditing: () => void;
  onStopEditing: () => void;
  onChange: (label: string) => void;
}

/**
 * Edge label pill. Shows the label at rest (nothing when empty); while
 * editing, an input sits over an invisible copy of the text, so the input
 * grows and shrinks with what is typed. Blur, `Enter` or `Escape` closes it.
 *
 * Positioning is the caller's job (React Flow's `EdgeLabelRenderer`).
 */
export function EdgeLabel({
  label,
  isEditing,
  onStartEditing,
  onStopEditing,
  onChange,
}: EdgeLabelProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  if (!isEditing && label.length === 0) return null;

  const handleDoubleClick = (event: MouseEvent) => {
    event.stopPropagation();
    onStartEditing();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === "Escape") {
      event.preventDefault();
      event.currentTarget.blur();
    }
  };

  return (
    <div
      onDoubleClick={handleDoubleClick}
      className="grid rounded-md border border-surface-border bg-elevated px-2 py-1 text-copy-primary"
    >
      <span
        aria-hidden={isEditing}
        className={cn(TEXT_CLASSES, isEditing && "invisible")}
      >
        {/* Trailing space leaves room for the caret at the end. */}
        {isEditing ? `${label || PLACEHOLDER} ` : label}
      </span>
      {isEditing && (
        <input
          ref={(element) => {
            if (!element || inputRef.current === element) return;
            inputRef.current = element;
            element.focus();
            element.setSelectionRange(element.value.length, element.value.length);
          }}
          value={label}
          placeholder={PLACEHOLDER}
          size={1}
          aria-label="Edge label"
          onChange={(event) => onChange(event.target.value)}
          onBlur={() => {
            inputRef.current = null;
            onStopEditing();
          }}
          onKeyDown={handleKeyDown}
          className={cn(
            TEXT_CLASSES,
            // nodrag/nopan/nowheel: text interactions must not move the canvas.
            "nodrag nopan nowheel w-full min-w-0 border-0 bg-transparent text-inherit outline-none placeholder:text-copy-faint",
          )}
        />
      )}
    </div>
  );
}
