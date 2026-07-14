"use client";

import { ButtonHTMLAttributes, ReactNode } from "react";

interface FilterChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Visual state — when true, the chip is filled with the dark zinc treatment. */
  active?: boolean;
  /** Optional leading dot in the chip's accent color. */
  dot?: ReactNode;
  /** Optional small counter rendered after the label. */
  count?: number;
  children: ReactNode;
}

/**
 * A single filter chip used in toolbar rows above lists/grids.
 * Active = filled zinc-900. Inactive = light zinc-100. Single accent dot when provided.
 */
export function FilterChip({
  active = false,
  dot,
  count,
  className = "",
  children,
  ...rest
}: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={[
        "inline-flex items-center gap-2 h-8 px-3 rounded-full text-xs font-semibold",
        "transition-colors duration-150",
        "whitespace-nowrap select-none",
        active
          ? "bg-zinc-900 text-white ring-1 ring-inset ring-zinc-900"
          : "bg-white text-zinc-700 ring-1 ring-inset ring-zinc-200 hover:bg-zinc-50 hover:ring-zinc-300",
        className,
      ].join(" ")}
      {...rest}
    >
      {dot ? (
        <span aria-hidden="true" className="flex items-center">
          {dot}
        </span>
      ) : null}
      <span>{children}</span>
      {typeof count === "number" ? (
        <span
          className={[
            "inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 rounded-full text-[10px] font-bold tabular-nums",
            active ? "bg-white/15 text-white" : "bg-zinc-100 text-zinc-600",
          ].join(" ")}
        >
          {count}
        </span>
      ) : null}
    </button>
  );
}
