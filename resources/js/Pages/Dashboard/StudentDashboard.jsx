import { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    Award,
    Bell,
    BookOpen,
    Calendar,
    ClipboardCheck,
    Clock,
    CreditCard,
    GraduationCap,
} from 'lucide-react';
import StudentLayout from '../../Layouts/StudentLayout';
import AnimatedCounter from '../../Components/Dashboard/AnimatedCounter';

function formatCurrency(amount) {
    return Number(amount || 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

export default function StudentDashboard({
    user,
    enrollment,
    stats,
    todayTimetable = [],
    notifications = [],
}) {
    const attendancePct = Math.min(100, Math.max(0, Number(stats.attendancePercentage) || 0));
    const [attendanceBarWidth, setAttendanceBarWidth] = useState(0);

    useEffect(() => {
        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

        if (prefersReduced) {
            setAttendanceBarWidth(attendancePct);
            return;
        }

        const timer = requestAnimationFrame(() => {
            setAttendanceBarWidth(attendancePct);
        });
        return () => cancelAnimationFrame(timer);
    }, [attendancePct]);

    const headerBadge = enrollment?.academic_year?.name ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-1.5 text-xs font-semibold text-[#A67C00]">
            <GraduationCap className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span>{enrollment.academic_year.name}</span>
        </span>
    ) : user?.admission_no ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-1.5 text-xs font-semibold text-[#A67C00]">
            <GraduationCap className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span>ID: {user.admission_no}</span>
        </span>
    ) : null;

    return (
        <StudentLayout
            title="Student Dashboard"
            subtitle={
                enrollment
                    ? `${user.name} · ${enrollment.school_class?.name} - Section ${enrollment.section?.name}`
                    : `Welcome, ${user.name}`
            }
            headerBadge={headerBadge}
        >
            {/* Top KPI Statistics Grid */}
            <section
                aria-label="Student Overview"
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5"
            >
                {/* Attendance Card */}
                <Link
                    href="/student/attendance"
                    style={{ animationDelay: '0ms' }}
                    className="group relative overflow-hidden rounded-[20px] border border-stone-200/80 bg-gradient-to-br from-emerald-50/65 via-white to-amber-50/30 p-5 sm:p-6 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60 hover:shadow-[0_12px_28px_-8px_rgba(16,185,129,0.18)] animate-erp-fade-up"
                >
                    <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#10B981]/[0.07] blur-xl transition-transform duration-500 group-hover:scale-125" />

                    <div className="relative flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#6B7280] dark:text-slate-400">
                                Attendance
                            </p>
                            <p className="mt-2.5 text-2xl sm:text-[28px] font-bold tracking-tight text-emerald-700 leading-none">
                                <AnimatedCounter
                                    value={attendancePct}
                                    decimals={Number.isInteger(attendancePct) ? 0 : 1}
                                    suffix="%"
                                />
                            </p>
                        </div>

                        <div
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg shadow-emerald-500/20 ring-2 ring-[#D4AF37]/25 transition-transform duration-300 group-hover:scale-110"
                            style={{ background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)' }}
                        >
                            <ClipboardCheck className="h-5 w-5" />
                        </div>
                    </div>

                    {/* Smooth Attendance Progress Visualization */}
                    <div className="relative mt-3.5 space-y-2">
                        <div
                            role="progressbar"
                            aria-valuenow={attendancePct}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label="Attendance percentage"
                            className="h-1.5 w-full rounded-full bg-stone-100 overflow-hidden"
                        >
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-[#10B981] to-[#D4AF37] transition-all duration-700 ease-out"
                                style={{ width: `${attendanceBarWidth}%` }}
                            />
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                            <span className="text-xs font-medium text-[#6B7280] dark:text-slate-400">
                                {stats.attendanceTotal > 0
                                    ? `${stats.attendanceTotal} total days`
                                    : 'No attendance records yet'}
                            </span>
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-[#A67C00] opacity-60 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </div>
                    </div>
                </Link>

                {/* Pending Homework Card */}
                <Link
                    href="/student/homework"
                    style={{ animationDelay: '60ms' }}
                    className="group relative overflow-hidden rounded-[20px] border border-stone-200/80 bg-gradient-to-br from-amber-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900 p-5 sm:p-6 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/70 hover:shadow-[0_12px_28px_-8px_rgba(212,175,55,0.22)] animate-erp-fade-up"
                >
                    <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#D4AF37]/[0.09] blur-xl transition-transform duration-500 group-hover:scale-125" />

                    <div className="relative flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#6B7280] dark:text-slate-400">
                                Pending Homework
                            </p>
                            <p className="mt-2.5 text-2xl sm:text-[28px] font-bold tracking-tight text-[#1F2937] leading-none">
                                <AnimatedCounter value={stats.pendingHomework} />
                            </p>
                        </div>

                        <div
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[#111827] dark:text-white shadow-lg shadow-amber-500/20 transition-transform duration-300 group-hover:scale-110"
                            style={{ background: 'linear-gradient(135deg, #D4AF37 0%, #F5C451 100%)' }}
                        >
                            <BookOpen className="h-5 w-5" />
                        </div>
                    </div>

                    <div className="relative mt-4 flex items-center justify-between gap-2 pt-3 border-t border-stone-200/60">
                        <span className="text-xs font-medium text-[#6B7280] dark:text-slate-400">
                            Tasks to submit
                        </span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#A67C00] opacity-60 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                </Link>

                {/* Upcoming Exams Card */}
                <Link
                    href="/student/exams"
                    style={{ animationDelay: '120ms' }}
                    className="group relative overflow-hidden rounded-[20px] border border-stone-200/80 bg-gradient-to-br from-indigo-50/65 via-white to-amber-50/25 p-5 sm:p-6 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60 hover:shadow-[0_12px_28px_-8px_rgba(99,102,241,0.18)] animate-erp-fade-up"
                >
                    <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-indigo-500/[0.07] blur-xl transition-transform duration-500 group-hover:scale-125" />

                    <div className="relative flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#6B7280] dark:text-slate-400">
                                Upcoming Exams
                            </p>
                            <p className="mt-2.5 text-2xl sm:text-[28px] font-bold tracking-tight text-[#1F2937] leading-none">
                                <AnimatedCounter value={stats.upcomingExams} />
                            </p>
                        </div>

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/20 ring-2 ring-[#D4AF37]/25 transition-transform duration-300 group-hover:scale-110">
                            <Award className="h-5 w-5" />
                        </div>
                    </div>

                    <div className="relative mt-4 flex items-center justify-between gap-2 pt-3 border-t border-stone-200/60">
                        <span className="text-xs font-medium text-[#6B7280] dark:text-slate-400">
                            Scheduled assessments
                        </span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#A67C00] opacity-60 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                </Link>

                {/* Pending Fee Card */}
                <Link
                    href="/student/fees"
                    style={{ animationDelay: '180ms' }}
                    className="group relative overflow-hidden rounded-[20px] border border-stone-200/80 bg-gradient-to-br from-rose-50/65 via-white to-amber-50/25 p-5 sm:p-6 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60 hover:shadow-[0_12px_28px_-8px_rgba(225,29,72,0.18)] animate-erp-fade-up"
                >
                    <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#E11D48]/[0.06] blur-xl transition-transform duration-500 group-hover:scale-125" />

                    <div className="relative flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#6B7280] dark:text-slate-400">
                                Pending Fee
                            </p>
                            <p className="mt-2.5 text-2xl sm:text-[28px] font-bold tracking-tight text-[#E11D48] leading-none">
                                <AnimatedCounter
                                    value={stats.pendingFee}
                                    prefix="$"
                                    decimals={2}
                                />
                            </p>
                        </div>

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E11D48] to-rose-600 text-white shadow-lg shadow-rose-500/20 ring-2 ring-[#D4AF37]/25 transition-transform duration-300 group-hover:scale-110">
                            <CreditCard className="h-5 w-5" />
                        </div>
                    </div>

                    <div className="relative mt-4 flex items-center justify-between gap-2 pt-3 border-t border-stone-200/60">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#10B981]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                            Paid: ${formatCurrency(stats.paidFee)}
                        </span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#A67C00] opacity-60 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                </Link>
            </section>

            {/* Bottom Widgets Grid: Today's Classes & Recent Notifications */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
                {/* Today's Classes */}
                <div
                    style={{ animationDelay: '240ms' }}
                    className="lg:col-span-7 rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] overflow-hidden flex flex-col animate-erp-fade-up"
                >
                    <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-stone-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#A67C00] border border-[#D4AF37]/30">
                                <Calendar className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                                <h2 className="text-base font-bold text-[#1F2937] truncate">
                                    Today&apos;s Classes
                                </h2>
                                <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                                    Your scheduled classes &amp; periods
                                </p>
                            </div>
                        </div>

                        <Link
                            href="/student/timetable"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/35 bg-amber-50/70 px-3.5 py-1.5 text-xs font-semibold text-[#A67C00] hover:bg-amber-100/70 hover:border-[#D4AF37]/60 transition-colors shrink-0"
                        >
                            <span>Full Timetable</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    <div className="flex-1 divide-y divide-stone-100 dark:divide-slate-800">
                        {todayTimetable.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 border border-[#D4AF37]/30 text-[#D4AF37] mb-3">
                                    <Clock className="h-6 w-6" />
                                </div>
                                <p className="text-sm font-semibold text-[#1F2937]">
                                    No classes scheduled for today.
                                </p>
                                <p className="mt-1 text-xs text-[#6B7280] dark:text-slate-400 max-w-xs">
                                    View your full weekly timetable to see upcoming subjects and periods.
                                </p>
                            </div>
                        ) : (
                            todayTimetable.map((slot) => (
                                <div
                                    key={slot.id}
                                    className="px-5 sm:px-6 py-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 hover:bg-amber-50/25 transition-colors"
                                >
                                    <div className="flex items-center gap-3.5 min-w-0">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-xs font-bold text-[#A67C00] border border-[#D4AF37]/30">
                                            {(slot.subject?.name || 'SB').slice(0, 2).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold text-[#1F2937] truncate">
                                                {slot.subject?.name}
                                            </p>
                                            <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate mt-0.5">
                                                {slot.teacher?.name || 'Teacher'}
                                                {slot.period?.name ? ` · ${slot.period.name}` : ''}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/35 bg-amber-50/70 px-3 py-1 text-xs font-semibold text-[#A67C00] font-mono shrink-0">
                                        <Clock className="h-3.5 w-3.5 text-[#D4AF37]" />
                                        <span>
                                            {slot.period?.start_time?.slice(0, 5)} – {slot.period?.end_time?.slice(0, 5)}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Recent Notifications */}
                <div
                    style={{ animationDelay: '300ms' }}
                    className="lg:col-span-5 rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] overflow-hidden flex flex-col animate-erp-fade-up"
                >
                    <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-stone-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#111827] text-[#F5C451] shadow-xs">
                                <Bell className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                                <h2 className="text-base font-bold text-[#1F2937] truncate">
                                    Recent Notifications
                                </h2>
                                <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                                    School announcements &amp; updates
                                </p>
                            </div>
                        </div>

                        <Link
                            href="/student/notifications"
                            className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-1.5 text-xs font-semibold text-[#A67C00] hover:bg-amber-50 hover:border-[#D4AF37]/40 transition-colors shrink-0"
                        >
                            <span>View All</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    <div className="flex-1 divide-y divide-stone-100 dark:divide-slate-800">
                        {notifications.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-400 mb-3">
                                    <Bell className="h-6 w-6" />
                                </div>
                                <p className="text-sm font-semibold text-[#1F2937]">
                                    No notifications yet.
                                </p>
                                <p className="mt-1 text-xs text-[#6B7280] dark:text-slate-400 max-w-xs">
                                    School notices, exam updates, and announcements will appear here.
                                </p>
                            </div>
                        ) : (
                            notifications.map((n) => (
                                <div
                                    key={n.id}
                                    className="px-5 sm:px-6 py-4 hover:bg-stone-50/80 transition-colors"
                                >
                                    <div className="flex items-center justify-between gap-2 mb-1.5">
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-[#D4AF37]/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#A67C00]">
                                            <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
                                            {n.category}
                                        </span>
                                        {n.published_at && (
                                            <span className="text-[11px] text-[#6B7280] dark:text-slate-400">
                                                {String(n.published_at).slice(0, 10)}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm font-semibold text-[#1F2937] leading-snug">
                                        {n.title}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </section>
        </StudentLayout>
    );
}
