export default function FormField({ label, htmlFor, required = false, error, hint, children, className = '' }) {
    return (
        <div className={className}>
            {label && (
                <label
                    htmlFor={htmlFor}
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                    {label}
                    {required && <span className="ml-0.5 text-rose-500">*</span>}
                </label>
            )}
            {children}
            {hint && !error && (
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{hint}</p>
            )}
            {error && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
            )}
        </div>
    );
}
