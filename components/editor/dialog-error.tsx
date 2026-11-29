interface DialogErrorProps {
  message: string | null;
}

/** Inline request error shown inside a project dialog. */
export function DialogError({ message }: DialogErrorProps) {
  if (!message) return null;
  return (
    <p role="alert" className="text-sm text-error">
      {message}
    </p>
  );
}
