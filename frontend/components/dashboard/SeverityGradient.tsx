interface SeverityGradientProps {
  criticalCount: number;
  totalCount: number;
}

export function SeverityGradient({ criticalCount, totalCount }: SeverityGradientProps) {
  const safeTotal = Math.max(totalCount, 0);
  const ratio = safeTotal > 0 ? Math.min(criticalCount / safeTotal, 1) : 0;
  const hasData = safeTotal > 0;

  return (
    <div className="space-y-2">
      <div
        className="relative h-1.5 w-full rounded-full overflow-hidden bg-zinc-100"
        role="img"
        aria-label={`${criticalCount} of ${totalCount} open incidents are critical`}
      >
        {hasData ? (
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-zinc-900 transition-all duration-700 ease-out"
            style={{ width: `${ratio * 100}%` }}
            aria-hidden="true"
          />
        ) : null}
      </div>
      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider">
        <span className="text-zinc-500 tabular-nums">
          {criticalCount} of {totalCount} critical
        </span>
        {hasData ? (
          <span className={ratio > 0.5 ? "text-red-600 tabular-nums" : "text-zinc-500 tabular-nums"}>
            {Math.round(ratio * 100)}%
          </span>
        ) : null}
      </div>
    </div>
  );
}
