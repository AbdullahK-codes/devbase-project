import { ReactNode, createElement } from "react";

interface StatCardProps {
  /** Small label above the number (e.g. "Open Incidents"). */
  label: string;
  /** The big number. */
  value: number | string;
  /** Optional icon, rendered in the top-right. */
  icon?: ReactNode;
  /** Optional subline below the number (e.g. "Last published 3 days ago"). */
  hint?: ReactNode;
  /** Optional custom content rendered below the number (e.g. a gradient bar). */
  children?: ReactNode;
  /** When provided, the card becomes a clickable link with subtle hover lift. */
  onClick?: () => void;
  /** Discreet accent — when true, draws a 1px top border in red. */
  alert?: boolean;
  className?: string;
}

/**
 * A single, restrained stat card. No gradients, no glow, no shadow games.
 * Just a label, a number, a hint, and an optional visualization below.
 */
export function StatCard({
  label,
  value,
  icon,
  hint,
  children,
  onClick,
  alert = false,
  className = "",
}: StatCardProps) {
  const interactive = typeof onClick === "function";

  return createElement(
    interactive ? "button" : "div",
    {
      onClick,
      type: interactive ? "button" : undefined,
      className: [
        "group relative text-left w-full",
        "rounded-2xl bg-white",
        "ring-1 ring-inset ring-zinc-200/80",
        "shadow-card",
        "p-6",
        interactive
          ? "transition-all duration-200 ease-out hover:-translate-y-px hover:shadow-card-hover hover:ring-zinc-300 cursor-pointer"
          : "",
        className,
      ].join(" "),
    },
    <>
      {alert && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px] rounded-t-2xl bg-red-500"
        />
      )}

      <div className="flex items-start justify-between gap-3 mb-4">
        <p className="text-eyebrow uppercase text-zinc-500">{label}</p>
        {icon ? (
          <span
            aria-hidden="true"
            className="text-zinc-400 group-hover:text-zinc-600 transition-colors"
          >
            {icon}
          </span>
        ) : null}
      </div>

      <p
        className="text-4xl font-black tracking-tighter text-zinc-900 tabular-nums"
        style={{ lineHeight: 1 }}
      >
        {value}
      </p>

      {hint ? (
        <p className="mt-2 text-sm text-zinc-500 leading-relaxed">{hint}</p>
      ) : null}

      {children ? <div className="mt-5">{children}</div> : null}
    </>,
  );
}
