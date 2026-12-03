import { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    ArrowDownLeft,
    ArrowUpRight,
    BarChart3,
    CheckCircle2,
    Clock,
    CreditCard,
    Percent,
    Receipt,
    TrendingUp,
    Wallet,
} from 'lucide-react';
import AccountantLayout from '../../Layouts/AccountantLayout';
import AnimatedCounter from '../../Components/Dashboard/AnimatedCounter';

function formatCurrency(amount) {
    return Number(amount || 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

export default function AccountantDashboard({ user, stats, recentPayments = [] }) {
    const collectionPct =
        stats.totalFees > 0 ? Math.round((stats.totalCollected / stats.totalFees) * 100) : 0;

    const [progressWidth, setProgressWidth] = useState(0);

    useEffect(() => {
        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

        if (prefersReduced) {
            setProgressWidth(Math.min(100, collectionPct));
            return;
        }

        const timer = requestAnimationFrame(() => {
            setProgressWidth(Math.min(100, collectionPct));
        });
        return () => cancelAnimationFrame(timer);
    }, [collectionPct]);

    const summaryCards = [
        {
            title: 'Total Billed (Net)',
            value: stats.totalFees,
            icon: Wallet,
            gradientBg: 'from-blue-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#2563EB] to-[#3B82F6]',
            iconShadow: 'shadow-blue-500/25',
            hoverBorder: 'hover:border-blue-300/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(37,99,235,0.18)]',
            orbColor: 'bg-[#2563EB]/[0.06]',
            valueColor: 'text-[#0F172A] dark:text-white',
            caption: 'Net fee receivables',
        },
        {
            title: 'Total Collected',
            value: stats.totalCollected,
            icon: CheckCircle2,
            gradientBg: 'from-emerald-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#10B981] to-[#059669]',
            iconShadow: 'shadow-emerald-500/25',
            hoverBorder: 'hover:border-emerald-300/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(16,185,129,0.18)]',
            orbColor: 'bg-[#10B981]/[0.06]',
            valueColor: 'text-emerald-700',
            caption: 'Total payments received',
        },
        {
            title: 'Pending Fees',
            value: stats.pendingFees,
            icon: Clock,
            gradientBg: 'from-rose-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#E11D48] to-[#F43F5E]',
            iconShadow: 'shadow-rose-500/25',
            hoverBorder: 'hover:border-rose-300/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(225,29,72,0.18)]',
            orbColor: 'bg-[#E11D48]/[0.06]',
            valueColor: 'text-[#E11D48]',
            caption: 'Outstanding balance',
        },
        {
            title: "Today's Collection",
            value: stats.todayCollection,
            icon: TrendingUp,
            gradientBg: 'from-teal-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#0F766E] to-[#14B8A6]',
            iconShadow: 'shadow-teal-500/25',
            hoverBorder: 'hover:border-teal-300/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(20,184,166,0.18)]',
            orbColor: 'bg-[#14B8A6]/[0.07]',
            valueColor: 'text-[#0F766E]',
            caption: 'Collected today',
        },
    ];

    return (
        <AccountantLayout
            title="Accountant Dashboard"
            subtitle={`Welcome back, ${user.name} · Financial & Fee Operations`}
        >
            {/* Financial Summary Cards */}
            <section
                aria-label="Financial Summary"
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5"
            >
                {summaryCards.map((card, index) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.title}
                            style={{ animationDelay: `${index * 60}ms` }}
                            className={`group relative overflow-hidden rounded-[20px] border border-slate-200/80 bg-gradient-to-br ${card.gradientBg} p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03),0_8px_24px_-6px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1 ${card.hoverBorder} ${card.hoverShadow} animate-erp-fade-up`}
                        >
                            {/* Subtle decorative background elements */}
                            <div
                                className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full ${card.orbColor} blur-xl transition-transform duration-500 group-hover:scale-125`}
                            />
                            <div
                                className={`pointer-events-none absolute right-3 bottom-3 h-14 w-14 rounded-full border border-slate-200/30 ${card.orbColor} opacity-50`}
                            />

                            <div className="relative flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-slate-400">
                                        {card.title}
                                    </p>
                                    <p
                                        className={`mt-2.5 text-2xl sm:text-[28px] font-bold tracking-tight ${card.valueColor} leading-none`}
                                    >
                                        <AnimatedCounter
                                            value={card.value}
                                            prefix="$"
                                            decimals={2}
                                        />
                                    </p>
                                </div>

                                <div
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${card.iconGradient} text-white shadow-lg ${card.iconShadow} transition-transform duration-300 group-hover:scale-110`}
                                >
                                    <Icon className="h-5 w-5" />
                                </div>
                            </div>

                            <div className="relative mt-4 pt-3 border-t border-slate-200/60">
                                <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                                    {card.caption}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </section>

            {/* Main Financial Grid */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
                {/* Collection Rate + Monthly Summary + Actions */}
                <div
                    style={{ animationDelay: '220ms' }}
                    className="lg:col-span-5 rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03),0_8px_24px_-6px_rgba(15,23,42,0.05)] flex flex-col justify-between space-y-6 animate-erp-fade-up"
                >
                    {/* Collection Rate Widget */}
                    <div className="space-y-4">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E] border border-teal-100">
                                    <Percent className="h-5 w-5" />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                                        Collection Rate
                                    </h2>
                                    <p className="text-xs text-[#64748B] dark:text-slate-400">
                                        Collected vs. pending tuition &amp; fees
                                    </p>
                                </div>
                            </div>
                            <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200/80 px-3 py-1 text-xs font-bold text-[#0F766E] tabular-nums">
                                {collectionPct}%
                            </span>
                        </div>

                        <div className="space-y-2.5">
                            <div
                                role="progressbar"
                                aria-valuenow={collectionPct}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-label="Fee collection rate"
                                className="h-3 w-full rounded-full bg-slate-100 overflow-hidden p-0.5"
                            >
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-[#0F766E] via-[#14B8A6] to-[#10B981] transition-all duration-700 ease-out"
                                    style={{ width: `${progressWidth}%` }}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3 pt-1">
                                <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/60 px-3.5 py-2.5">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700/80">
                                        Collected
                                    </p>
                                    <p className="mt-0.5 text-sm sm:text-base font-bold text-emerald-700 tabular-nums">
                                        ${formatCurrency(stats.totalCollected)}
                                    </p>
                                </div>
                                <div className="rounded-xl border border-rose-200/70 bg-rose-50/60 px-3.5 py-2.5">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-700/80">
                                        Pending
                                    </p>
                                    <p className="mt-0.5 text-sm sm:text-base font-bold text-[#E11D48] tabular-nums">
                                        ${formatCurrency(stats.pendingFees)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Monthly Financial Summary */}
                    <div className="pt-5 border-t border-slate-100">
                        <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-slate-400 mb-3.5">
                            Monthly Summary
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/50 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-50/80">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-emerald-700/90">
                                        Monthly Collection
                                    </span>
                                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#10B981]/15 text-[#10B981]">
                                        <ArrowDownLeft className="h-3.5 w-3.5" />
                                    </span>
                                </div>
                                <p className="mt-2 text-lg sm:text-xl font-bold text-emerald-700 tabular-nums">
                                    <AnimatedCounter
                                        value={stats.monthlyCollection}
                                        prefix="$"
                                        decimals={2}
                                    />
                                </p>
                            </div>

                            <div className="rounded-2xl border border-rose-200/70 bg-rose-50/50 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-rose-50/80">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-rose-700/90">
                                        Monthly Expenses
                                    </span>
                                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#E11D48]/15 text-[#E11D48]">
                                        <ArrowUpRight className="h-3.5 w-3.5" />
                                    </span>
                                </div>
                                <p className="mt-2 text-lg sm:text-xl font-bold text-[#E11D48] tabular-nums">
                                    <AnimatedCounter
                                        value={stats.monthlyExpenses}
                                        prefix="$"
                                        decimals={2}
                                    />
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Quick Financial Actions */}
                    <div className="pt-1 flex flex-col sm:flex-row gap-2.5">
                        <Link
                            href="/accountant/student-fees"
                            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#10B981] px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-teal-700/20 hover:from-[#0D655E] hover:to-[#059669] hover:-translate-y-0.5 transition-all duration-200"
                        >
                            <CreditCard className="h-4 w-4 shrink-0" />
                            <span>Collect Fee</span>
                        </Link>
                        <Link
                            href="/accountant/expenses"
                            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-[#0F172A] dark:text-white hover:bg-slate-50 hover:border-slate-300 hover:-translate-y-0.5 transition-all duration-200"
                        >
                            <Receipt className="h-4 w-4 shrink-0 text-[#64748B] dark:text-slate-400" />
                            <span>Add Expense</span>
                        </Link>
                    </div>
                </div>

                {/* Recent Fee Receipts */}
                <div
                    style={{ animationDelay: '280ms' }}
                    className="lg:col-span-7 rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.03),0_8px_24px_-6px_rgba(15,23,42,0.05)] overflow-hidden flex flex-col animate-erp-fade-up"
                >
                    <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E] border border-teal-100">
                                <Receipt className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                                <h2 className="text-base font-bold text-[#0F172A] dark:text-white truncate">
                                    Recent Fee Receipts
                                </h2>
                                <p className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                                    Latest student fee payments &amp; receipts
                                </p>
                            </div>
                        </div>

                        <Link
                            href="/accountant/reports"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200/80 bg-teal-50/70 px-3.5 py-1.5 text-xs font-semibold text-[#0F766E] hover:bg-teal-100/70 hover:border-teal-300 transition-colors shrink-0"
                        >
                            <BarChart3 className="h-3.5 w-3.5" />
                            <span>Financial Reports</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    <div className="flex-1 divide-y divide-slate-100 dark:divide-slate-800">
                        {recentPayments.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
                                    <Receipt className="h-6 w-6" />
                                </div>
                                <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
                                    No payments recorded yet.
                                </p>
                                <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400 max-w-xs">
                                    Collect a student fee payment to generate receipts and track incoming revenue here.
                                </p>
                            </div>
                        ) : (
                            recentPayments.map((pay) => (
                                <Link
                                    key={pay.id}
                                    href={`/accountant/payments/${pay.id}/receipt`}
                                    className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/80 dark:bg-slate-800/50 transition-colors group"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-xs font-bold text-[#0F766E] border border-teal-100">
                                            {(pay.student?.name || 'S').slice(0, 2).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <p className="text-sm font-semibold text-[#0F172A] dark:text-white truncate group-hover:text-[#0F766E] transition-colors">
                                                    {pay.student?.name || 'Student'}
                                                </p>
                                                {pay.student?.admission_no && (
                                                    <span className="hidden sm:inline-block rounded-md bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-[#64748B] dark:text-slate-400">
                                                        {pay.student.admission_no}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-[#64748B] dark:text-slate-400 truncate mt-0.5">
                                                {pay.receipt_number}
                                                {pay.student_fee?.title ? ` · ${pay.student_fee.title}` : ''}
                                                {pay.payment_date ? ` · ${pay.payment_date}` : ''}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2.5 shrink-0">
                                        {(pay.status || pay.payment_method) && (
                                            <span className="hidden sm:inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#64748B] dark:text-slate-400">
                                                {pay.status || pay.payment_method}
                                            </span>
                                        )}
                                        <span className="text-sm font-bold text-[#10B981] tabular-nums">
                                            +${formatCurrency(pay.amount)}
                                        </span>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            </section>
        </AccountantLayout>
    );
}
