import { ReactNode } from "react";

interface PageHeaderProps {
  /** Tiny label above the title (e.g. "Workspace", "Knowledge Base") */
  eyebrow?: ReactNode;
  /** Big display title. Uses the text-display utility. */
  title: ReactNode;
  /** Optional muted description below the title. */
  description?: ReactNode;
  /** Right-aligned action slot (buttons, search, etc.). */
  actions?: ReactNode;
  /** Optional content rendered below the title row (filters, tabs, etc.). */
  children?: ReactNode;
  className?: string;
}

/**
 * The canonical page header used by every dashboard page.
 * Establishes the symmetry between pages:
 *   - same display font size
 *   - same vertical rhythm
 *   - same actions-on-the-right placement
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  children,
  className = "",
}: PageHeaderProps) {
  return (
    <header className={["pb-8 border-b border-zinc-100", className].join(" ")}>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 flex-1">
          {eyebrow ? (
            <p className="text-eyebrow uppercase text-zinc-500 mb-3">
              {eyebrow}
            </p>
          ) : null}
          <h1
            className="text-display text-zinc-900"
            style={{ fontSize: "clamp(2.25rem, 4vw, 3rem)" }}
          >
            {title}
          </h1>
          {description ? (
            <p className="mt-3 text-base text-zinc-500 max-w-2xl leading-relaxed">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap sm:shrink-0">
            {actions}
          </div>
        ) : null}
      </div>
      {children ? <div className="mt-6">{children}</div> : null}
    </header>
  );
}
