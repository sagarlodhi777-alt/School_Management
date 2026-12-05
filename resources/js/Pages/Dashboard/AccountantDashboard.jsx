import { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    ArrowDownLeft,
    ArrowUpRight,
    BarChart3,
    BookOpen,
    Briefcase,
    Bus,
    CheckCircle2,
    Clock,
    CreditCard,
    FolderKanban,
    Percent,
    Receipt,
    TrendingUp,
    Wallet,
} from 'lucide-react';
import AccountantLayout from '../../Layouts/AccountantLayout';
import AnimatedCounter from '../../Components/Dashboard/AnimatedCounter';
import StatusBadge from '../../Components/UI/StatusBadge';

function formatCurrency(amount) {
    return Number(amount || 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

export default function AccountantDashboard({
    user,
    stats,
    pendingDuesList = [],
    recentExpenses = [],
    recentPayments = [],
}) {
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
            href: '/accountant/student-fees',
            icon: Wallet,
            gradientBg: 'from-blue-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#2563EB] to-[#3B82F6]',
            iconShadow: 'shadow-blue-500/25',
            valueColor: 'text-[#0F172A] dark:text-white',
            caption: `${stats.activeStructuresCount || 0} active fee structures`,
        },
        {
            title: 'Total Collected',
            value: stats.totalCollected,
            href: '/accountant/student-fees',
            icon: CheckCircle2,
            gradientBg: 'from-emerald-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#10B981] to-[#059669]',
            iconShadow: 'shadow-emerald-500/25',
            valueColor: 'text-emerald-700',
            caption: `Today: $${formatCurrency(stats.todayCollection)}`,
        },
        {
            title: 'Pending Fees',
            value: stats.pendingFees,
            href: '/accountant/student-fees',
            icon: Clock,
            gradientBg: 'from-rose-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#E11D48] to-[#F43F5E]',
            iconShadow: 'shadow-rose-500/25',
            valueColor: 'text-[#E11D48]',
            caption: 'Outstanding receivables',
        },
        {
            title: 'Total Expenses',
            value: stats.totalExpenses || 0,
            href: '/accountant/expenses',
            icon: TrendingUp,
            gradientBg: 'from-amber-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#D97706] to-[#F59E0B]',
            iconShadow: 'shadow-amber-500/25',
            valueColor: 'text-amber-700',
            caption: `This month: $${formatCurrency(stats.monthlyExpenses)}`,
        },
        {
            title: 'Transport Fees Due',
            value: stats.transportFeesPending || 0,
            href: '/accountant/transport-fees',
            icon: Bus,
            gradientBg: 'from-cyan-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#06B6D4] to-[#0284C7]',
            iconShadow: 'shadow-cyan-500/25',
            valueColor: 'text-cyan-700',
            caption: 'Pending transport bills',
        },
        {
            title: 'Library Fines Due',
            value: stats.libraryFinesPending || 0,
            href: '/accountant/library-fines',
            icon: BookOpen,
            gradientBg: 'from-violet-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#7C3AED] to-[#6366F1]',
            iconShadow: 'shadow-violet-500/25',
            valueColor: 'text-violet-700',
            caption: 'Unpaid library fines',
        },
        {
            title: 'Paid Payroll',
            value: stats.paidPayroll || 0,
            href: '/accountant/payroll',
            icon: Briefcase,
            gradientBg: 'from-teal-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#0F766E] to-[#14B8A6]',
            iconShadow: 'shadow-teal-500/25',
            valueColor: 'text-[#0F766E]',
            caption: `${stats.pendingPayrollsCount || 0} pending disbursements`,
        },
        {
            title: 'Monthly Collection',
            value: stats.monthlyCollection || 0,
            href: '/accountant/reports',
            icon: FolderKanban,
            gradientBg: 'from-emerald-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#059669] to-[#10B981]',
            iconShadow: 'shadow-emerald-500/25',
            valueColor: 'text-emerald-700',
            caption: 'Collected this month',
        },
    ];

    return (
        <AccountantLayout
            title="Accountant Dashboard"
            subtitle={`Welcome back, ${user.name}${user.designation ? ` · ${user.designation}` : ''} · Financial & Fee Operations`}
        >
            {/* Financial Summary Cards */}
            <section aria-label="Financial Summary" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
                {summaryCards.map((card, index) => {
                    const Icon = card.icon;
                    return (
                        <Link
                            key={card.title}
                            href={card.href}
                            style={{ animationDelay: `${index * 45}ms` }}
                            className={`group relative overflow-hidden rounded-[20px] border border-slate-200/80 bg-gradient-to-br ${card.gradientBg} p-5 sm:p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-teal-300 animate-erp-fade-up`}
                        >
                            <div className="relative flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-slate-400">
                                        {card.title}
                                    </p>
                                    <p className={`mt-2.5 text-2xl sm:text-[26px] font-bold tracking-tight ${card.valueColor} leading-none`}>
                                        <AnimatedCounter value={card.value} prefix="$" decimals={2} />
                                    </p>
                                </div>
                                <div
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${card.iconGradient} text-white shadow-lg ${card.iconShadow}`}
                                >
                                    <Icon className="h-5 w-5" />
                                </div>
                            </div>
                            <div className="relative mt-4 flex items-center justify-between gap-2 pt-3 border-t border-slate-200/60">
                                <span className="text-xs font-medium text-[#64748B] dark:text-slate-400 truncate">
                                    {card.caption}
                                </span>
                                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#0F766E] opacity-60 group-hover:opacity-100" />
                            </div>
                        </Link>
                    );
                })}
            </section>

            {/* Main Financial Grid */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
                <div className="lg:col-span-5 rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E] border border-teal-100">
                                    <Percent className="h-5 w-5" />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-[#0F172A] dark:text-white">Collection Rate</h2>
                                    <p className="text-xs text-[#64748B] dark:text-slate-400">Collected vs. pending tuition &amp; fees</p>
                                </div>
                            </div>
                            <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200/80 px-3 py-1 text-xs font-bold text-[#0F766E] tabular-nums">
                                {collectionPct}%
                            </span>
                        </div>

                        <div className="space-y-2.5">
                            <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden p-0.5">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-[#0F766E] via-[#14B8A6] to-[#10B981] transition-all duration-700"
                                    style={{ width: `${progressWidth}%` }}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3 pt-1">
                                <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/60 px-3.5 py-2.5">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700/80">Collected</p>
                                    <p className="mt-0.5 text-sm sm:text-base font-bold text-emerald-700 tabular-nums">
                                        ${formatCurrency(stats.totalCollected)}
                                    </p>
                                </div>
                                <div className="rounded-xl border border-rose-200/70 bg-rose-50/60 px-3.5 py-2.5">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-700/80">Pending</p>
                                    <p className="mt-0.5 text-sm sm:text-base font-bold text-[#E11D48] tabular-nums">
                                        ${formatCurrency(stats.pendingFees)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3.5">
                        <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-[#64748B]">Monthly Cashflow</h3>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/50 p-3.5">
                                <span className="text-xs font-semibold text-emerald-700/90 flex items-center justify-between">
                                    <span>Income</span>
                                    <ArrowDownLeft className="h-3.5 w-3.5" />
                                </span>
                                <p className="mt-2 text-lg font-bold text-emerald-700 tabular-nums">
                                    ${formatCurrency(stats.monthlyCollection)}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-rose-200/70 bg-rose-50/50 p-3.5">
                                <span className="text-xs font-semibold text-rose-700/90 flex items-center justify-between">
                                    <span>Expenses</span>
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                </span>
                                <p className="mt-2 text-lg font-bold text-[#E11D48] tabular-nums">
                                    ${formatCurrency(stats.monthlyExpenses)}
                                </p>
                            </div>
                        </div>

                        <div className="pt-1 flex flex-col sm:flex-row gap-2.5">
                            <Link
                                href="/accountant/student-fees"
                                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#10B981] px-4 py-2.5 text-xs font-semibold text-white"
                            >
                                <CreditCard className="h-4 w-4 shrink-0" />
                                <span>Collect Fee</span>
                            </Link>
                            <Link
                                href="/accountant/expenses"
                                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-[#0F172A] dark:text-white"
                            >
                                <Receipt className="h-4 w-4 shrink-0 text-[#64748B]" />
                                <span>Add Expense</span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Recent Fee Receipts */}
                <div className="lg:col-span-7 rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden flex flex-col">
                    <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E] border border-teal-100">
                                <Receipt className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-[#0F172A] dark:text-white">Recent Fee Receipts</h2>
                                <p className="text-xs text-[#64748B]">Latest student fee payments &amp; receipts</p>
                            </div>
                        </div>
                        <Link
                            href="/accountant/reports"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200/80 bg-teal-50/70 px-3.5 py-1.5 text-xs font-semibold text-[#0F766E]"
                        >
                            <BarChart3 className="h-3.5 w-3.5" />
                            <span>Reports</span>
                        </Link>
                    </div>
                    <div className="flex-1 divide-y divide-slate-100 dark:divide-slate-800">
                        {recentPayments.length === 0 ? (
                            <p className="px-5 py-12 text-center text-xs text-slate-500">No payments recorded yet.</p>
                        ) : (
                            recentPayments.map((pay) => (
                                <Link
                                    key={pay.id}
                                    href={`/accountant/payments/${pay.id}/receipt`}
                                    className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                                >
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-[#0F172A] dark:text-white truncate">
                                            {pay.student?.name || 'Student'} ({pay.student?.admission_no})
                                        </p>
                                        <p className="text-xs text-[#64748B] truncate mt-0.5">
                                            {pay.receipt_number} · {pay.student_fee?.title} · {pay.payment_date}
                                        </p>
                                    </div>
                                    <span className="text-sm font-bold text-[#10B981] tabular-nums shrink-0">
                                        +${formatCurrency(pay.amount)}
                                    </span>
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            </section>

            {/* Pending Student Dues Table & Recent Expenses */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
                <div className="lg:col-span-7 rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <h2 className="text-base font-bold text-[#0F172A] dark:text-white">Pending Student Dues</h2>
                        <Link href="/accountant/student-fees" className="text-xs font-semibold text-[#0F766E] hover:underline">
                            Collect Fees
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50/90 dark:bg-slate-800/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80 dark:border-slate-800">
                                <tr>
                                    <th className="px-4 py-3 w-12">S No.</th>
                                    <th className="px-4 py-3">Student</th>
                                    <th className="px-4 py-3">Fee Title</th>
                                    <th className="px-4 py-3">Balance</th>
                                    <th className="px-4 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {pendingDuesList.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                                            All student fees are cleared!
                                        </td>
                                    </tr>
                                ) : (
                                    pendingDuesList.map((fee, idx) => (
                                        <tr key={fee.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                                            <td className="px-4 py-3 text-xs font-semibold text-slate-500 tabular-nums">{idx + 1}</td>
                                            <td className="px-4 py-3">
                                                <p className="font-semibold text-slate-900 dark:text-white">{fee.student?.name}</p>
                                                <p className="text-xs text-slate-400">{fee.student?.admission_no}</p>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{fee.title}</td>
                                            <td className="px-4 py-3 font-bold text-[#E11D48] tabular-nums">
                                                ${formatCurrency(fee.balance_amount ?? (fee.total_amount - fee.discount_amount - fee.paid_amount))}
                                            </td>
                                            <td className="px-4 py-3"><StatusBadge status={fee.status} /></td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="lg:col-span-5 rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <h2 className="text-base font-bold text-[#0F172A] dark:text-white">Recent Expenses</h2>
                        <Link href="/accountant/expenses" className="text-xs font-semibold text-[#0F766E] hover:underline">
                            View All
                        </Link>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {recentExpenses.length === 0 ? (
                            <p className="px-5 py-8 text-center text-xs text-slate-500">No expenses recorded yet.</p>
                        ) : (
                            recentExpenses.map((exp) => (
                                <div key={exp.id} className="px-5 py-3.5 flex items-center justify-between gap-2 text-xs">
                                    <div className="min-w-0">
                                        <p className="font-semibold text-slate-900 dark:text-white truncate">{exp.title}</p>
                                        <p className="text-slate-500 truncate">
                                            {exp.category?.name || 'General'} · {exp.expense_date}
                                        </p>
                                    </div>
                                    <span className="font-bold text-[#E11D48] tabular-nums shrink-0">
                                        -${formatCurrency(exp.amount)}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </section>
        </AccountantLayout>
    );
}
