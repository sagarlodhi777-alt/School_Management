import { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    Award,
    Calendar,
    CalendarCheck2,
    CheckCircle2,
    Clock,
    CreditCard,
    Receipt,
    School,
    TrendingUp,
    UserCheck,
    Users,
    Wallet,
    XCircle,
} from 'lucide-react';
import AdminLayout from '../../Layouts/AdminLayout';
import AnimatedCounter from '../../Components/Dashboard/AnimatedCounter';
import MiniBarChart from '../../Components/UI/MiniBarChart';
import StatusBadge from '../../Components/UI/StatusBadge';

function formatCurrency(amount) {
    return Number(amount || 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

export default function AdminDashboard({ user, stats, recentPayments = [], upcomingExams = [] }) {
    const collectionPct =
        stats.totalBilled > 0
            ? Math.min(100, Math.round((stats.totalCollected / stats.totalBilled) * 100))
            : 0;

    const [progressWidth, setProgressWidth] = useState(0);

    useEffect(() => {
        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

        if (prefersReduced) {
            setProgressWidth(collectionPct);
            return;
        }

        const timer = requestAnimationFrame(() => {
            setProgressWidth(collectionPct);
        });
        return () => cancelAnimationFrame(timer);
    }, [collectionPct]);

    const isAcademicYearSet = Boolean(stats.currentYear && stats.currentYear !== 'Not Set');

    const totalAttendanceToday =
        (Number(stats.todayPresent) || 0) +
        (Number(stats.todayAbsent) || 0) +
        (Number(stats.todayLate) || 0);

    const statCards = [
        {
            title: 'Active Students',
            value: stats.totalStudents,
            href: '/admin/students',
            icon: Users,
            gradientBg: 'from-blue-50/70 via-white to-white dark:from-blue-950/30 dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#2563EB] to-[#3B82F6]',
            iconShadow: 'shadow-blue-500/25',
            hoverBorder: 'hover:border-blue-300/80 dark:hover:border-blue-700/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(37,99,235,0.2)]',
            orbColor: 'bg-[#2563EB]/[0.06]',
            accentText: 'text-[#2563EB]',
            isCurrency: false,
            subtitle: 'Enrolled & active',
        },
        {
            title: 'Active Teachers',
            value: stats.totalTeachers,
            href: '/admin/teachers',
            icon: UserCheck,
            gradientBg: 'from-indigo-50/70 via-white to-white dark:from-indigo-950/30 dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#4F46E5] to-[#7C3AED]',
            iconShadow: 'shadow-indigo-500/25',
            hoverBorder: 'hover:border-indigo-300/80 dark:hover:border-indigo-700/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(79,70,229,0.2)]',
            orbColor: 'bg-[#4F46E5]/[0.06]',
            accentText: 'text-[#4F46E5]',
            isCurrency: false,
            subtitle: 'Faculty members',
        },
        {
            title: 'Active Classes',
            value: stats.totalClasses,
            href: '/admin/academic/classes',
            icon: School,
            gradientBg: 'from-cyan-50/70 via-white to-white dark:from-cyan-950/30 dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#06B6D4] to-[#0284C7]',
            iconShadow: 'shadow-cyan-500/25',
            hoverBorder: 'hover:border-cyan-300/80 dark:hover:border-cyan-700/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(6,182,212,0.2)]',
            orbColor: 'bg-[#06B6D4]/[0.07]',
            accentText: 'text-[#0891B2]',
            isCurrency: false,
            subtitle: 'Academic classes',
        },
        {
            title: 'Fee Collected',
            value: stats.totalCollected,
            href: '/admin/fees/overview',
            icon: CreditCard,
            gradientBg: 'from-emerald-50/70 via-white to-white dark:from-emerald-950/30 dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#10B981] to-[#059669]',
            iconShadow: 'shadow-emerald-500/25',
            hoverBorder: 'hover:border-emerald-300/80 dark:hover:border-emerald-700/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(16,185,129,0.2)]',
            orbColor: 'bg-[#10B981]/[0.06]',
            accentText: 'text-[#059669]',
            isCurrency: true,
            pending: stats.totalPending,
        },
    ];

    const attendanceItems = [
        {
            label: 'Present',
            value: stats.todayPresent,
            icon: CheckCircle2,
            bg: 'bg-emerald-50/80 dark:bg-emerald-950/30',
            border: 'border-emerald-200/70 dark:border-emerald-900/60',
            iconBg: 'bg-[#10B981]/15 text-[#10B981]',
            valueColor: 'text-emerald-700 dark:text-emerald-400',
            labelColor: 'text-emerald-700/80 dark:text-emerald-300/80',
        },
        {
            label: 'Absent',
            value: stats.todayAbsent,
            icon: XCircle,
            bg: 'bg-rose-50/80 dark:bg-rose-950/30',
            border: 'border-rose-200/70 dark:border-rose-900/60',
            iconBg: 'bg-[#EF4444]/15 text-[#EF4444]',
            valueColor: 'text-rose-700 dark:text-rose-400',
            labelColor: 'text-rose-700/80 dark:text-rose-300/80',
        },
        {
            label: 'Late',
            value: stats.todayLate,
            icon: Clock,
            bg: 'bg-amber-50/80 dark:bg-amber-950/30',
            border: 'border-amber-200/70 dark:border-amber-900/60',
            iconBg: 'bg-[#F59E0B]/15 text-[#F59E0B]',
            valueColor: 'text-amber-700 dark:text-amber-400',
            labelColor: 'text-amber-700/80 dark:text-amber-300/80',
        },
    ];

    const academicYearBadge = (
        <Link
            href="/admin/academic/years"
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                isAcademicYearSet
                    ? 'border-blue-200/80 bg-blue-50/80 text-[#2563EB] hover:bg-blue-100/70'
                    : 'border-amber-200/90 bg-amber-50/90 text-amber-700 hover:bg-amber-100/70'
            }`}
        >
            <CalendarCheck2 className="h-3.5 w-3.5 shrink-0" />
            <span>
                Academic Year:{' '}
                <strong className="font-bold">
                    {isAcademicYearSet ? stats.currentYear : 'Not Set'}
                </strong>
            </span>
        </Link>
    );

    return (
        <AdminLayout
            title="Admin Dashboard"
            subtitle={`Welcome back, ${user.name} · Here is your school operations overview`}
            headerBadge={academicYearBadge}
        >
            {/* Top KPI Statistics Grid */}
            <section aria-label="Key Statistics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
                {statCards.map((card, index) => {
                    const Icon = card.icon;
                    return (
                        <Link
                            key={card.title}
                            href={card.href}
                            style={{ animationDelay: `${index * 60}ms` }}
                            className={`group relative overflow-hidden rounded-[20px] border border-slate-200/80 bg-gradient-to-br ${card.gradientBg} p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03),0_8px_24px_-6px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1 ${card.hoverBorder} ${card.hoverShadow} animate-erp-fade-up`}
                        >
                            {/* Decorative abstract background orb */}
                            <div
                                className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full ${card.orbColor} blur-xl transition-transform duration-500 group-hover:scale-125`}
                            />
                            <div
                                className={`pointer-events-none absolute right-3 bottom-3 h-14 w-14 rounded-full border border-slate-200/30 ${card.orbColor} opacity-50`}
                            />

                            <div className="relative flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B]">
                                        {card.title}
                                    </p>
                                    <p className="mt-2.5 text-2xl sm:text-[28px] font-bold tracking-tight text-[#111827] leading-none">
                                        {card.isCurrency ? (
                                            <AnimatedCounter
                                                value={card.value}
                                                prefix="$"
                                                decimals={2}
                                            />
                                        ) : (
                                            <AnimatedCounter value={card.value} />
                                        )}
                                    </p>
                                </div>

                                <div
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${card.iconGradient} text-white shadow-lg ${card.iconShadow} transition-transform duration-300 group-hover:scale-110`}
                                >
                                    <Icon className="h-5 w-5" />
                                </div>
                            </div>

                            <div className="relative mt-4 flex items-center justify-between gap-2 pt-3 border-t border-slate-200/60">
                                {card.isCurrency ? (
                                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#EF4444]">
                                        <span className="h-1.5 w-1.5 rounded-full bg-[#EF4444]" />
                                        Pending: ${formatCurrency(card.pending)}
                                    </span>
                                ) : (
                                    <span className="text-xs font-medium text-[#64748B]">
                                        {card.subtitle}
                                    </span>
                                )}
                                <ArrowUpRight
                                    className={`h-4 w-4 shrink-0 ${card.accentText} opacity-60 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5`}
                                />
                            </div>
                        </Link>
                    );
                })}
            </section>

            {/* Middle Grid: Fee Collection & Attendance + Recent Fee Payments */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
                {/* Fee Collection Progress & Today's Student Attendance */}
                <div
                    style={{ animationDelay: '220ms' }}
                    className="lg:col-span-6 rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03),0_8px_24px_-6px_rgba(15,23,42,0.05)] flex flex-col justify-between space-y-6 animate-erp-fade-up"
                >
                    {/* Fee Collection Progress */}
                    <div className="space-y-4">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-[#2563EB] dark:text-blue-400 border border-blue-100 dark:border-blue-900">
                                    <TrendingUp className="h-5 w-5" />
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-[#111827] dark:text-white">
                                        Fee Collection Progress
                                    </h2>
                                    <p className="text-xs text-[#64748B] dark:text-slate-400">
                                        Collected vs. pending tuition &amp; fees
                                    </p>
                                </div>
                            </div>
                            <span className="inline-flex items-center rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-200/80 dark:border-blue-900 px-3 py-1 text-xs font-bold text-[#2563EB] dark:text-blue-400 tabular-nums">
                                {collectionPct}%
                            </span>
                        </div>

                        {/* Animated Progress Bar */}
                        <div className="space-y-2">
                            <div
                                role="progressbar"
                                aria-valuenow={collectionPct}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-label="Fee collection progress"
                                className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden p-0.5"
                            >
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#06B6D4] transition-all duration-700 ease-out"
                                    style={{ width: `${progressWidth}%` }}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3 pt-1">
                                <div className="rounded-xl border border-emerald-200/70 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/30 px-3.5 py-2.5">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700/80 dark:text-emerald-300/80">
                                        Collected
                                    </p>
                                    <p className="mt-0.5 text-sm sm:text-base font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                        ${formatCurrency(stats.totalCollected)}
                                    </p>
                                </div>
                                <div className="rounded-xl border border-rose-200/70 dark:border-rose-900/60 bg-rose-50/60 dark:bg-rose-950/30 px-3.5 py-2.5">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-700/80 dark:text-rose-300/80">
                                        Pending
                                    </p>
                                    <p className="mt-0.5 text-sm sm:text-base font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                                        ${formatCurrency(stats.totalPending)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Today's Student Attendance */}
                    <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-slate-400">
                                Today&apos;s Student Attendance
                            </h3>
                            <Link
                                href="/admin/attendance/students"
                                className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:text-[#4F46E5] transition-colors"
                            >
                                {totalAttendanceToday > 0
                                    ? `${totalAttendanceToday} marked`
                                    : 'Mark Attendance'}
                            </Link>
                        </div>

                        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                            {attendanceItems.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.label}
                                        className={`rounded-2xl border ${item.border} ${item.bg} p-3 sm:p-3.5 transition-transform duration-200 hover:-translate-y-0.5`}
                                    >
                                        <div className="flex items-center justify-between gap-1">
                                            <span className={`text-[11px] font-semibold ${item.labelColor}`}>
                                                {item.label}
                                            </span>
                                            <span
                                                className={`flex h-6 w-6 items-center justify-center rounded-lg ${item.iconBg}`}
                                            >
                                                <Icon className="h-3.5 w-3.5" />
                                            </span>
                                        </div>
                                        <p className={`mt-2 text-xl sm:text-2xl font-bold tracking-tight ${item.valueColor} tabular-nums`}>
                                            <AnimatedCounter value={item.value} />
                                        </p>
                                    </div>
                                );
                            })}
                        </div>

                        <MiniBarChart
                            items={[
                                { label: 'Present', value: Number(stats.todayPresent) || 0, color: 'bg-emerald-500' },
                                { label: 'Absent', value: Number(stats.todayAbsent) || 0, color: 'bg-rose-500' },
                                { label: 'Late', value: Number(stats.todayLate) || 0, color: 'bg-amber-500' },
                            ]}
                            valueFormatter={(v) => `${v} students`}
                            emptyLabel="No student attendance marked today yet."
                        />
                    </div>
                </div>

                {/* Recent Fee Payments */}
                <div
                    style={{ animationDelay: '280ms' }}
                    className="lg:col-span-6 rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.03),0_8px_24px_-6px_rgba(15,23,42,0.05)] overflow-hidden flex flex-col animate-erp-fade-up"
                >
                    <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-[#10B981] border border-emerald-100 dark:border-emerald-900">
                                <Wallet className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                                <h2 className="text-base font-bold text-[#111827] dark:text-white truncate">
                                    Recent Fee Payments
                                </h2>
                                <p className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                                    Latest recorded student transactions
                                </p>
                            </div>
                        </div>
                        <Link
                            href="/admin/fees/overview"
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:border-blue-200 transition-colors shrink-0"
                        >
                            <span>View All</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    <div className="flex-1 divide-y divide-slate-100 dark:divide-slate-800">
                        {recentPayments.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mb-3">
                                    <Receipt className="h-6 w-6" />
                                </div>
                                <p className="text-sm font-semibold text-[#111827] dark:text-white">
                                    No fee payments recorded yet
                                </p>
                                <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400 max-w-xs">
                                    Recent student fee receipts will appear here as soon as payments are collected.
                                </p>
                            </div>
                        ) : (
                            recentPayments.map((pay) => (
                                <div
                                    key={pay.id}
                                    className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300">
                                            {(pay.student?.name || 'S').slice(0, 2).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <p className="text-sm font-semibold text-[#111827] dark:text-white truncate">
                                                    {pay.student?.name || 'Student'}
                                                </p>
                                                {pay.student?.admission_no && (
                                                    <span className="hidden sm:inline-block rounded-md bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-[#64748B] dark:text-slate-400">
                                                        {pay.student.admission_no}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-[#64748B] dark:text-slate-400 truncate mt-0.5">
                                                {pay.receipt_number} · {pay.payment_date}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2.5 shrink-0">
                                        {(pay.status || pay.payment_method) && (
                                            <span className="hidden sm:inline-flex items-center rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#64748B] dark:text-slate-300">
                                                {pay.status || pay.payment_method}
                                            </span>
                                        )}
                                        <span className="text-sm font-bold text-[#10B981] tabular-nums">
                                            +${formatCurrency(pay.amount)}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </section>

            {/* Bottom Section: Examinations */}
            <section
                style={{ animationDelay: '340ms' }}
                className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.03),0_8px_24px_-6px_rgba(15,23,42,0.05)] overflow-hidden animate-erp-fade-up"
            >
                <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-[#4F46E5] dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900">
                            <Award className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-base font-bold text-[#111827] dark:text-white">Examinations</h2>
                            <p className="text-xs text-[#64748B] dark:text-slate-400">
                                Upcoming &amp; active examination schedules
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/admin/exams"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-[#1D4ED8] transition-colors"
                    >
                        <span>Manage Exams</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                </div>

                {upcomingExams.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 px-6 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mb-3">
                            <Award className="h-6 w-6" />
                        </div>
                        <p className="text-sm font-semibold text-[#111827] dark:text-white">
                            No examinations scheduled yet
                        </p>
                        <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400 max-w-sm">
                            Create and schedule examinations from the Exams module to track schedules and result publishing.
                        </p>
                    </div>
                ) : (
                    <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                        {upcomingExams.map((exam) => (
                            <Link
                                key={exam.id}
                                href={`/admin/exams/${exam.id}`}
                                className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/40 p-4 hover:bg-white dark:hover:bg-slate-800 hover:border-blue-200 dark:hover:border-blue-800 hover:shadow-md hover:shadow-slate-200/50 dark:hover:shadow-none transition-all duration-200"
                            >
                                <div className="min-w-0">
                                    <p className="text-sm font-bold text-[#111827] dark:text-white truncate group-hover:text-[#2563EB] dark:group-hover:text-blue-400 transition-colors">
                                        {exam.name}
                                    </p>
                                    <p className="mt-1.5 text-xs text-[#64748B] dark:text-slate-400 flex items-center gap-1.5">
                                        <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                        <span className="truncate">
                                            {exam.start_date} – {exam.end_date}
                                        </span>
                                    </p>
                                </div>
                                <div className="shrink-0">
                                    <StatusBadge
                                        status={exam.results_published ? 'published' : exam.status}
                                    />
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>
        </AdminLayout>
    );
}
