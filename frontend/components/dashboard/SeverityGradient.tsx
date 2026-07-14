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
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, #10b981 0%, #f59e0b 50%, #f97316 75%, #dc2626 100%)",
          }}
        />
        {hasData ? (
          <div
            className="absolute top-1/2 h-3 w-3 -translate-y-1/2 -translate-x-1/2 rounded-full bg-white ring-2 ring-zinc-900 shadow-card transition-all duration-700 ease-out"
            style={{ left: `${ratio * 100}%` }}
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
