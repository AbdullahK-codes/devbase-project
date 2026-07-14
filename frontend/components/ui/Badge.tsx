import { ReactNode } from "react";
import {
  severityTone,
  statusTone,
  roleTone,
  actionTone,
  type SeverityTone,
  type StatusTone,
  type RoleTone,
  type ActionTone,
  type ToneClasses,
} from "@/lib/badge-styles";

type Variant = "neutral" | "severity" | "status" | "role" | "action";

interface BadgeProps {
  variant?: Variant;
  /** Used when variant is "severity" / "status" / "role" / "action" */
  value?: string;
  /** Override the automatically formatted label */
  children?: ReactNode;
  /** Add a leading dot (useful for status chips and action events) */
  dot?: boolean;
  /** Hide the surrounding pill — render as a bare colored stripe */
  bare?: boolean;
  className?: string;
  /** Allow the chip to pulse for "live" states like OPEN */
  pulse?: boolean;
}

const baseSurface =
  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ring-1 ring-inset";

function toneOrFallback(tone: ToneClasses | undefined): ToneClasses {
  return (
    tone ?? {
      surface: "bg-zinc-50",
      text: "text-zinc-700",
      ring: "ring-zinc-600/20",
      solid: "bg-zinc-600 text-white",
    }
  );
}

export function Badge({
  variant = "neutral",
  value,
  children,
  dot = false,
  bare = false,
  className = "",
  pulse = false,
}: BadgeProps) {
  let tone: ToneClasses = toneOrFallback(undefined);
  let label: ReactNode = children ?? (value ?? "");

  switch (variant) {
    case "severity": {
      tone = severityTone(value as SeverityTone);
      label = children ?? (value ?? "").toUpperCase();
      break;
    }
    case "status": {
      tone = statusTone(value as StatusTone);
      label = children ?? (value ?? "").toUpperCase();
      break;
    }
    case "role": {
      tone = roleTone(value as RoleTone);
      label = children ?? (value ?? "").replace("_", " ").toUpperCase();
      break;
    }
    case "action": {
      const a = actionTone(value as ActionTone);
      tone = {
        surface: a.surface,
        text: a.text,
        ring: a.ring,
        solid: a.solid,
      };
      label = children ?? a.label;
      break;
    }
    case "neutral":
    default:
      tone = {
        surface: "bg-zinc-100",
        text: "text-zinc-700",
        ring: "ring-zinc-500/15",
        solid: "bg-zinc-700 text-white",
      };
      label = children ?? value ?? "";
      break;
  }

  if (bare) {
    return (
      <span
        className={["inline-block h-2 w-1 rounded-sm", tone.solid.split(" ")[0], className].join(" ")}
        aria-hidden="true"
      />
    );
  }

  return (
    <span className={[baseSurface, tone.surface, tone.text, tone.ring, className].join(" ")}>
      {(dot || pulse) && (
        <span
          className={[
            "h-1.5 w-1.5 rounded-full bg-current opacity-80",
            pulse ? "animate-pulse" : "",
          ].join(" ")}
          aria-hidden="true"
        />
      )}
      {label}
    </span>
  );
}
