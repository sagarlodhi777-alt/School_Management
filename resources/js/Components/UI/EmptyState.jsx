const ACCENTS = {
    blue: 'border-blue-200/70 bg-blue-50/80 text-blue-600 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400',
    violet: 'border-violet-200/70 bg-violet-50/80 text-violet-600 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-400',
    emerald: 'border-emerald-200/70 bg-emerald-50/80 text-emerald-600 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400',
    gold: 'border-amber-300/60 bg-amber-50/80 text-amber-600 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-400',
};

export default function EmptyState({ icon: Icon, title, description, action, accent = 'blue' }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-700/80 bg-slate-50/40 dark:bg-slate-800/30 px-6 py-10 text-center">
            {Icon && (
                <div className={`mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border ${ACCENTS[accent] || ACCENTS.blue}`}>
                    <Icon className="h-5 w-5" />
                </div>
            )}
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</p>
            {description && (
                <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {description}
                </p>
            )}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}
