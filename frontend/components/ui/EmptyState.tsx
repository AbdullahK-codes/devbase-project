import { ReactNode } from "react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  /** Tone of the icon background. Keeps things neutral by default. */
  tone?: "neutral" | "success" | "warning" | "danger";
}

const toneBg = {
  neutral: "bg-zinc-100 text-zinc-500",
  success: "bg-emerald-50 text-emerald-600",
  warning: "bg-amber-50 text-amber-600",
  danger: "bg-red-50 text-red-600",
};

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = "",
  tone = "neutral",
}: EmptyStateProps) {
  return (
    <div
      className={[
        "flex flex-col items-center justify-center text-center",
        "py-16 px-6",
        className,
      ].join(" ")}
    >
      {icon ? (
        <div
          className={[
            "h-14 w-14 rounded-2xl flex items-center justify-center mb-5",
            toneBg[tone],
          ].join(" ")}
          aria-hidden="true"
        >
          {icon}
        </div>
      ) : null}
      <h3 className="text-base font-bold text-zinc-900 mb-1">{title}</h3>
      {description ? (
        <p className="text-sm text-zinc-500 max-w-sm leading-relaxed">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
