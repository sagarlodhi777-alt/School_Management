import { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    Award,
    Bell,
    BookOpen,
    Briefcase,
    Bus,
    Calendar,
    CalendarCheck2,
    CalendarRange,
    CheckCircle2,
    Clock,
    CreditCard,
    Layers,
    Library,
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

export default function AdminDashboard({
    user,
    stats,
    classOverview = [],
    recentStudents = [],
    pendingLeaves = [],
    recentNotifications = [],
    recentPayments = [],
    upcomingExams = [],
}) {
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
            subtitle: `${stats.totalSections || 0} active sections`,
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
            subtitle: `Today present: ${stats.teacherTodayPresent || 0}`,
        },
        {
            title: 'Parents & Guardians',
            value: stats.totalParents || 0,
            href: '/admin/parents',
            icon: Users,
            gradientBg: 'from-amber-50/70 via-white to-white dark:from-amber-950/25 dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#D97706] to-[#F59E0B]',
            iconShadow: 'shadow-amber-500/25',
            hoverBorder: 'hover:border-amber-300/80 dark:hover:border-amber-700/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(245,158,11,0.2)]',
            orbColor: 'bg-amber-500/[0.06]',
            accentText: 'text-amber-600',
            subtitle: `${stats.totalStaff || 0} staff · ${stats.totalAccountants || 0} accountants`,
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
            subtitle: `${stats.totalSubjects || 0} subjects · ${stats.totalPeriods || 0} periods`,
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
        {
            title: 'Total Expenses',
            value: stats.totalExpenses || 0,
            href: '/admin/payroll',
            icon: Wallet,
            gradientBg: 'from-rose-50/70 via-white to-white dark:from-rose-950/25 dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#E11D48] to-[#F43F5E]',
            iconShadow: 'shadow-rose-500/25',
            hoverBorder: 'hover:border-rose-300/80 dark:hover:border-rose-700/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(244,63,94,0.2)]',
            orbColor: 'bg-rose-500/[0.06]',
            accentText: 'text-rose-600',
            isCurrency: true,
            subtitle: `This month: $${formatCurrency(stats.monthlyExpenses || 0)}`,
        },
        {
            title: 'Pending Leave Requests',
            value: (stats.pendingStudentLeaves || 0) + (stats.pendingStaffLeaves || 0),
            href: '/admin/leave-requests',
            icon: CalendarRange,
            gradientBg: 'from-violet-50/70 via-white to-white dark:from-violet-950/25 dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#7C3AED] to-[#6366F1]',
            iconShadow: 'shadow-violet-500/25',
            hoverBorder: 'hover:border-violet-300/80 dark:hover:border-violet-700/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(124,58,237,0.2)]',
            orbColor: 'bg-violet-500/[0.06]',
            accentText: 'text-violet-600',
            subtitle: `${stats.pendingStudentLeaves || 0} student · ${stats.pendingStaffLeaves || 0} staff`,
        },
        {
            title: 'Library & Transport',
            value: (stats.libraryBooks || 0) + (stats.transportVehicles || 0),
            href: '/admin/library',
            icon: Library,
            gradientBg: 'from-teal-50/70 via-white to-white dark:from-teal-950/25 dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#0D9488] to-[#14B8A6]',
            iconShadow: 'shadow-teal-500/25',
            hoverBorder: 'hover:border-teal-300/80 dark:hover:border-teal-700/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(20,184,166,0.2)]',
            orbColor: 'bg-teal-500/[0.06]',
            accentText: 'text-teal-600',
            subtitle: `${stats.libraryBooks || 0} books · ${stats.transportRoutes || 0} routes`,
        },
    ];

    const moduleCards = [
        {
            title: 'Academics & Timetable',
            href: '/admin/timetables',
            icon: BookOpen,
            color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/40',
            metrics: [
                { label: 'Subjects', value: stats.totalSubjects || 0 },
                { label: 'Periods', value: stats.totalPeriods || 0 },
                { label: 'Homework', value: stats.publishedHomework || 0 },
            ],
        },
        {
            title: 'Transport Fleet',
            href: '/admin/transport',
            icon: Bus,
            color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/40',
            metrics: [
                { label: 'Vehicles', value: stats.transportVehicles || 0 },
                { label: 'Routes', value: stats.transportRoutes || 0 },
                { label: 'Students', value: stats.transportAllocations || 0 },
            ],
        },
        {
            title: 'Library Circulation',
            href: '/admin/library',
            icon: Library,
            color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40',
            metrics: [
                { label: 'Copies', value: stats.libraryCopies || 0 },
                { label: 'Issued', value: stats.libraryIssued || 0 },
                { label: 'Overdue', value: stats.libraryOverdue || 0 },
            ],
        },
        {
            title: 'Staff & Payroll',
            href: '/admin/staff/dashboard',
            icon: Briefcase,
            color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40',
            metrics: [
                { label: 'Total Staff', value: stats.totalStaff || 0 },
                { label: 'Pending Pay', value: stats.pendingPayroll || 0 },
                { label: 'Notices', value: stats.activeNotifications || 0 },
            ],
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
            subtitle={`Welcome back, ${user.name} · Complete school-wide operations overview`}
            headerBadge={academicYearBadge}
        >
            {/* Top 8 KPI Statistics Grid */}
            <section aria-label="Key Statistics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
                {statCards.map((card, index) => {
                    const Icon = card.icon;
                    return (
                        <Link
                            key={card.title}
                            href={card.href}
                            style={{ animationDelay: `${index * 45}ms` }}
                            className={`group relative overflow-hidden rounded-[20px] border border-slate-200/80 bg-gradient-to-br ${card.gradientBg} p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03),0_8px_24px_-6px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1 ${card.hoverBorder} ${card.hoverShadow} animate-erp-fade-up`}
                        >
                            <div
                                className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full ${card.orbColor} blur-xl transition-transform duration-500 group-hover:scale-125`}
                            />
                            <div className="relative flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-slate-400">
                                        {card.title}
                                    </p>
                                    <p className="mt-2.5 text-2xl sm:text-[26px] font-bold tracking-tight text-[#111827] dark:text-white leading-none">
                                        {card.isCurrency ? (
                                            <AnimatedCounter value={card.value} prefix="$" decimals={2} />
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

                            <div className="relative mt-4 flex items-center justify-between gap-2 pt-3 border-t border-slate-200/60 dark:border-slate-800">
                                {card.pending !== undefined ? (
                                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#EF4444]">
                                        <span className="h-1.5 w-1.5 rounded-full bg-[#EF4444]" />
                                        Pending: ${formatCurrency(card.pending)}
                                    </span>
                                ) : (
                                    <span className="text-xs font-medium text-[#64748B] dark:text-slate-400 truncate">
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

            {/* Quick Modules Breakdown Strip */}
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {moduleCards.map((mod) => {
                    const Icon = mod.icon;
                    return (
                        <Link
                            key={mod.title}
                            href={mod.href}
                            className="group rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs hover:border-blue-300 dark:hover:border-blue-700 transition-all"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                    <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${mod.color}`}>
                                        <Icon className="h-4 w-4" />
                                    </span>
                                    <h2 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                                        {mod.title}
                                    </h2>
                                </div>
                                <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-blue-600" />
                            </div>
                            <div className="mt-4 grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
                                {mod.metrics.map((m) => (
                                    <div key={m.label}>
                                        <p className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                                            {m.value}
                                        </p>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{m.label}</p>
                                    </div>
                                ))}
                            </div>
                        </Link>
                    );
                })}
            </section>

            {/* Middle Grid: Fee Collection & Attendance + Recent Fee Payments */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
                {/* Fee Collection Progress & Today's Attendance */}
                <div className="lg:col-span-6 rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-6">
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
                                        Billed ${formatCurrency(stats.totalBilled)} · Paid Payroll ${formatCurrency(stats.paidPayroll || 0)}
                                    </p>
                                </div>
                            </div>
                            <span className="inline-flex items-center rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-200/80 dark:border-blue-900 px-3 py-1 text-xs font-bold text-[#2563EB] dark:text-blue-400 tabular-nums">
                                {collectionPct}%
                            </span>
                        </div>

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

                    {/* Today's Student & Teacher Attendance */}
                    <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-slate-400">
                                Today&apos;s Student Attendance
                            </h3>
                            <Link
                                href="/admin/attendance/students"
                                className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:text-[#4F46E5] transition-colors"
                            >
                                {totalAttendanceToday > 0 ? `${totalAttendanceToday} marked` : 'Mark Attendance'}
                            </Link>
                        </div>

                        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                            {attendanceItems.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.label}
                                        className={`rounded-2xl border ${item.border} ${item.bg} p-3 sm:p-3.5`}
                                    >
                                        <div className="flex items-center justify-between gap-1">
                                            <span className={`text-[11px] font-semibold ${item.labelColor}`}>
                                                {item.label}
                                            </span>
                                            <span className={`flex h-6 w-6 items-center justify-center rounded-lg ${item.iconBg}`}>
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
                <div className="lg:col-span-6 rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden flex flex-col">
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
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:bg-blue-50 transition-colors shrink-0"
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
                            </div>
                        ) : (
                            recentPayments.map((pay, idx) => (
                                <div
                                    key={pay.id}
                                    className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <span className="text-xs font-semibold text-slate-400 w-5 tabular-nums">{idx + 1}.</span>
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
                                        {pay.payment_method && (
                                            <span className="hidden sm:inline-flex items-center rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[#64748B] dark:text-slate-300">
                                                {pay.payment_method}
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

            {/* Class-Wise Overview Table (Nursery -> Class 12) */}
            <section className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
                <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-400 border border-cyan-100 dark:border-cyan-900">
                            <Layers className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-base font-bold text-[#111827] dark:text-white">
                                Class-Wise Strength, Subjects &amp; Timetables
                            </h2>
                            <p className="text-xs text-[#64748B] dark:text-slate-400">
                                Complete breakdown across all active classes for {stats.currentYear}
                            </p>
                        </div>
                    </div>
                    <Link
                        href="/admin/academic/classes"
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:bg-blue-50 transition-colors"
                    >
                        <span>Manage Classes</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50/90 dark:bg-slate-800/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
                            <tr>
                                <th className="px-5 py-3.5 w-14">S No.</th>
                                <th className="px-5 py-3.5">Class</th>
                                <th className="px-5 py-3.5">Sections</th>
                                <th className="px-5 py-3.5">Class Teacher</th>
                                <th className="px-5 py-3.5">Subjects</th>
                                <th className="px-5 py-3.5">Periods</th>
                                <th className="px-5 py-3.5">Students</th>
                                <th className="px-5 py-3.5 text-right">Timetable</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {classOverview.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-5 py-8 text-center text-slate-500">
                                        No active classes configured yet.
                                    </td>
                                </tr>
                            ) : (
                                classOverview.map((cls, idx) => (
                                    <tr key={cls.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                                        <td className="px-5 py-3 text-xs font-semibold text-slate-500 tabular-nums">{idx + 1}</td>
                                        <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">
                                            {cls.name} <span className="font-mono text-xs text-slate-400">({cls.code})</span>
                                        </td>
                                        <td className="px-5 py-3 text-slate-600 dark:text-slate-300 tabular-nums">{cls.sections_count}</td>
                                        <td className="px-5 py-3 text-slate-600 dark:text-slate-300">{cls.class_teacher || 'Unassigned'}</td>
                                        <td className="px-5 py-3 text-slate-600 dark:text-slate-300 tabular-nums">{cls.mapped_subjects}</td>
                                        <td className="px-5 py-3 text-slate-600 dark:text-slate-300 tabular-nums">{cls.period_count}</td>
                                        <td className="px-5 py-3 font-bold text-blue-600 dark:text-blue-400 tabular-nums">{cls.enrolled_students}</td>
                                        <td className="px-5 py-3 text-right">
                                            <Link
                                                href={`/admin/timetables?school_class_id=${cls.id}`}
                                                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                                            >
                                                View Timetable
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Recent Students & Pending Leaves */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
                <div className="lg:col-span-7 rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
                    <div className="px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                            Recently Admitted Students
                        </h2>
                        <Link
                            href="/admin/students"
                            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                        >
                            All Students
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50/90 dark:bg-slate-800/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80 dark:border-slate-800">
                                <tr>
                                    <th className="px-4 py-3 w-12">S No.</th>
                                    <th className="px-4 py-3">Student</th>
                                    <th className="px-4 py-3">Admission No</th>
                                    <th className="px-4 py-3">Class / Section</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {recentStudents.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                                            No students admitted yet.
                                        </td>
                                    </tr>
                                ) : (
                                    recentStudents.map((st, idx) => {
                                        const enr = st.enrollments?.[0];
                                        return (
                                            <tr key={st.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                                                <td className="px-4 py-3 text-xs font-semibold text-slate-500 tabular-nums">{idx + 1}</td>
                                                <td className="px-4 py-3">
                                                    <Link href={`/admin/students/${st.id}`} className="font-semibold text-slate-900 dark:text-white hover:text-blue-600">
                                                        {st.name}
                                                    </Link>
                                                    <p className="text-xs text-slate-400">{st.email}</p>
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">{st.admission_no || '—'}</td>
                                                <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                                                    {enr ? `${enr.school_class?.name} - ${enr.section?.name}` : 'Unallocated'}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pending Leave Requests & Notices */}
                <div className="lg:col-span-5 space-y-5">
                    <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                Pending Student Leaves
                            </h2>
                            <Link
                                href="/admin/leave-requests"
                                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                            >
                                Review All
                            </Link>
                        </div>
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {pendingLeaves.length === 0 ? (
                                <p className="px-5 py-6 text-center text-xs text-slate-500">
                                    No pending student leave requests.
                                </p>
                            ) : (
                                pendingLeaves.map((lr) => (
                                    <div key={lr.id} className="px-5 py-3 flex items-center justify-between gap-2 text-xs">
                                        <div className="min-w-0">
                                            <p className="font-semibold text-slate-900 dark:text-white truncate">
                                                {lr.student?.name} ({lr.leave_type})
                                            </p>
                                            <p className="text-slate-500 truncate">
                                                {lr.start_date} to {lr.end_date} · By {lr.parent?.name}
                                            </p>
                                        </div>
                                        <StatusBadge status={lr.status} />
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Bell className="h-4 w-4 text-blue-600" />
                                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                    Recent Notices
                                </h2>
                            </div>
                            <Link
                                href="/admin/notifications"
                                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                            >
                                Manage
                            </Link>
                        </div>
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {recentNotifications.length === 0 ? (
                                <p className="px-5 py-6 text-center text-xs text-slate-500">
                                    No active notices published.
                                </p>
                            ) : (
                                recentNotifications.map((n) => (
                                    <div key={n.id} className="px-5 py-3 flex items-center justify-between gap-2 text-xs">
                                        <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{n.title}</p>
                                        <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600 dark:text-slate-300 shrink-0">
                                            {n.target_audience}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Bottom Section: Examinations */}
            <section className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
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
                        <p className="text-sm font-semibold text-[#111827] dark:text-white">
                            No examinations scheduled yet
                        </p>
                    </div>
                ) : (
                    <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                        {upcomingExams.map((exam) => (
                            <Link
                                key={exam.id}
                                href={`/admin/exams/${exam.id}`}
                                className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/40 p-4 hover:bg-white dark:hover:bg-slate-800 hover:border-blue-200 transition-all duration-200"
                            >
                                <div className="min-w-0">
                                    <p className="text-sm font-bold text-[#111827] dark:text-white truncate group-hover:text-[#2563EB] transition-colors">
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
                                    <StatusBadge status={exam.results_published ? 'published' : exam.status} />
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>
        </AdminLayout>
    );
}
