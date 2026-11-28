import type { ReactNode } from "react";
import { FileText, Ghost, Share2, Sparkles, type LucideIcon } from "lucide-react";

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

const features: Feature[] = [
  {
    icon: Sparkles,
    title: "AI Architecture Generation",
    description: "Describe your system, AI maps it to nodes and edges on a live canvas.",
  },
  {
    icon: Share2,
    title: "Real-time Collaboration",
    description: "Live cursors, presence indicators, and shared node editing across your team.",
  },
  {
    icon: FileText,
    title: "Instant Spec Generation",
    description: "Export a complete Markdown technical spec directly from the canvas graph.",
  },
];

interface AuthLayoutProps {
  children: ReactNode;
}

/**
 * Two-panel auth layout: 50/50 on large screens with the product summary on a
 * surface-colored left panel and the centered Clerk form on the right.
 * Small screens show the form only.
 */
export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen bg-base font-sans">
      <aside className="hidden w-1/2 flex-col justify-between border-r border-surface-border bg-surface p-12 lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-brand text-primary-foreground">
            <Ghost className="size-5" aria-hidden />
          </div>
          <span className="text-base font-semibold text-copy-primary">Casper AI</span>
        </div>

        <div className="max-w-lg">
          <h1 className="max-w-sm text-3xl font-semibold leading-tight tracking-tight text-copy-primary">
            Design systems at the speed of thought.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-copy-muted">
            Describe your architecture in plain English. Casper AI maps it to a
            shared canvas your whole team can refine in real time.
          </p>

          <ul className="mt-10 space-y-6">
            {features.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex gap-4">
                <div className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-surface-border bg-accent-dim text-brand">
                  <Icon className="size-3.5" aria-hidden />
                </div>
                <div>
                  <p className="text-sm font-medium text-copy-primary">{title}</p>
                  <p className="mt-1 text-sm text-copy-muted">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-copy-faint">© Casper AI. All rights reserved.</p>
      </aside>

      <main className="flex flex-1 items-center justify-center p-6">
        {children}
      </main>
    </div>
  );
}
