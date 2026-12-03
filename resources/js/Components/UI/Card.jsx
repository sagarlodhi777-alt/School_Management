export function Card({ children, className = '', padding = '' }) {
    return (
        <div
            className={`rounded-[20px] border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03),0_8px_24px_-6px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900 ${padding} ${className}`}
        >
            {children}
        </div>
    );
}

export function CardHeader({ icon: Icon, iconClassName = 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20', title, subtitle, action }) {
    return (
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
                {Icon && (
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${iconClassName}`}>
                        <Icon className="h-4 w-4" />
                    </div>
                )}
                <div className="min-w-0">
                    <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">{title}</h2>
                    {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{subtitle}</p>}
                </div>
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}

export default Card;
