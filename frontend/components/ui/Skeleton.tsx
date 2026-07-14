import { HTMLAttributes } from "react";

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Width/height shorthand. Either a Tailwind class or a CSS value. */
  width?: string;
  height?: string;
  /** Circle instead of rounded rectangle. */
  circle?: boolean;
}

/**
 * Neutral shimmer placeholder. Replaces spinner loaders throughout
 * the dashboard. Honors `prefers-reduced-motion` (handled globally
 * in globals.css).
 */
export function Skeleton({
  width,
  height,
  circle = false,
  className = "",
  style,
  ...rest
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={[
        "bg-zinc-200/70",
        "bg-[linear-gradient(90deg,rgba(228,228,231,0)_0%,rgba(228,228,231,0.6)_50%,rgba(228,228,231,0)_100%)]",
        "bg-[length:200%_100%]",
        "animate-shimmer",
        circle ? "rounded-full" : "rounded-lg",
        className,
      ].join(" ")}
      style={{ width, height, ...style }}
      {...rest}
    />
  );
}

interface SkeletonTextProps {
  lines?: number;
  className?: string;
}

/** Multi-line text placeholder. The last line is shorter. */
export function SkeletonText({ lines = 3, className = "" }: SkeletonTextProps) {
  return (
    <div className={["flex flex-col gap-2", className].join(" ")} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          height="0.65rem"
          className={i === lines - 1 ? "w-2/3" : "w-full"}
        />
      ))}
    </div>
  );
}
