import { Loader2 } from 'lucide-react';

const VARIANTS = {
    primary: 'bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm shadow-blue-600/20 focus:ring-blue-500/30',
    emerald: 'bg-gradient-to-r from-[#0F766E] to-[#10B981] text-white hover:brightness-105 shadow-sm shadow-emerald-600/20 focus:ring-emerald-500/30',
    violet: 'bg-gradient-to-r from-[#7C3AED] to-[#6366F1] text-white hover:brightness-105 shadow-sm shadow-violet-600/20 focus:ring-violet-500/30',
    gold: 'bg-gradient-to-r from-[#D4AF37] to-[#F5C451] text-[#111827] hover:brightness-95 shadow-sm shadow-amber-500/20 focus:ring-amber-400/30',
    secondary: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 focus:ring-slate-400/25',
    danger: 'bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-600/20 focus:ring-rose-500/30',
    ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white',
};

const SIZES = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2 text-xs sm:text-sm rounded-xl',
    lg: 'px-5 py-2.5 text-sm rounded-xl',
};

export default function Button({
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    icon: Icon,
    children,
    className = '',
    type = 'button',
    ...props
}) {
    return (
        <button
            type={type}
            disabled={disabled || loading}
            className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 focus:outline-none focus:ring-4 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer ${
                VARIANTS[variant] || VARIANTS.primary
            } ${SIZES[size] || SIZES.md} ${className}`}
            {...props}
        >
            {loading ? (
                <Loader2 className="h-4 w-4 animate-spin shrink-0" />
            ) : (
                Icon && <Icon className="h-4 w-4 shrink-0" />
            )}
            {children}
        </button>
    );
}
