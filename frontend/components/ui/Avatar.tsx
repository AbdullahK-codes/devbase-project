import { HTMLAttributes } from "react";

type Size = "xs" | "sm" | "md" | "lg";

interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  name?: string | null;
  src?: string | null;
  size?: Size;
  /** Show a colored status dot in the corner (e.g. online indicator). */
  online?: boolean;
  /** Use a different seed for the auto-generated background gradient. */
  seed?: string;
}

const sizeClasses: Record<Size, string> = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
};

const dotSize: Record<Size, string> = {
  xs: "h-1.5 w-1.5 ring-1",
  sm: "h-2 w-2 ring-2",
  md: "h-2.5 w-2.5 ring-2",
  lg: "h-3 w-3 ring-2",
};

/**
 * Deterministic palette picker. Same name → same colors, so the
 * "Abdullah" avatar in the sidebar matches the "Abdullah" avatar
 * in the activity feed.
 */
function paletteFor(name: string) {
  const palettes = [
    "bg-zinc-200 text-zinc-700",
    "bg-stone-200 text-stone-700",
    "bg-slate-200 text-slate-700",
    "bg-neutral-200 text-neutral-700",
    "bg-zinc-200 text-zinc-700",
    "bg-stone-200 text-stone-800",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return palettes[Math.abs(hash) % palettes.length];
}

function initials(name?: string | null): string {
  if (!name) return "?";
  const trimmed = name.trim();
  if (!trimmed) return "?";
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({
  name,
  src,
  size = "md",
  online = false,
  seed,
  className = "",
  ...rest
}: AvatarProps) {
  const palette = paletteFor(seed ?? name ?? "?");
  const display = initials(name);

  return (
    <span
      className={[
        "relative inline-flex items-center justify-center rounded-full",
        "font-bold uppercase tracking-tight",
        "ring-1 ring-inset ring-white/40",
        "overflow-hidden",
        sizeClasses[size],
        src ? "" : palette,
        className,
      ].join(" ")}
      {...rest}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={name ?? ""}
          className="h-full w-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{display}</span>
      )}

      {online && (
        <span
          className={[
            "absolute bottom-0 right-0 rounded-full bg-emerald-500 ring-white",
            dotSize[size],
          ].join(" ")}
          aria-label="Online"
        />
      )}
    </span>
  );
}
