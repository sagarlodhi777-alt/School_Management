/**
 * Lightweight pure-SVG bar chart for real backend summary metrics.
 * Shows an informative empty state when all values are zero or items are empty.
 */
export default function MiniBarChart({ items = [], valueFormatter, emptyLabel = 'No chart data available yet.' }) {
    const hasData = items.some((item) => Number(item.value) > 0);
    const maxVal = Math.max(1, ...items.map((item) => Number(item.value) || 0));

    if (!items.length || !hasData) {
        return (
            <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
                {emptyLabel}
            </div>
        );
    }

    return (
        <div className="space-y-2.5">
            {items.map((item) => {
                const val = Number(item.value) || 0;
                const pct = Math.max(4, Math.round((val / maxVal) * 100));
                return (
                    <div key={item.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-600 dark:text-slate-300 truncate">
                                {item.label}
                            </span>
                            <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                                {valueFormatter ? valueFormatter(val) : val.toLocaleString()}
                            </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                                className="h-full rounded-full transition-all duration-700 ease-out"
                                style={{
                                    width: `${pct}%`,
                                    backgroundColor: item.color || '#2563EB',
                                }}
                            />
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
