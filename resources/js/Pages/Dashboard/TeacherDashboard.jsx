import { Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    Award,
    Bell,
    BookOpen,
    BookOpenCheck,
    Calendar,
    Clock,
    School,
    Users,
} from 'lucide-react';
import TeacherLayout from '../../Layouts/TeacherLayout';
import AnimatedCounter from '../../Components/Dashboard/AnimatedCounter';

export default function TeacherDashboard({ user, stats, todayTimetable = [], notifications = [] }) {
    const statCards = [
        {
            title: 'Assigned Classes',
            value: stats.assignedClasses,
            href: '/teacher/classes',
            icon: School,
            gradientBg: 'from-violet-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#7C3AED] to-[#6D28D9]',
            iconShadow: 'shadow-violet-500/25',
            hoverBorder: 'hover:border-violet-300/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(124,58,237,0.2)]',
            orbColor: 'bg-[#7C3AED]/[0.06]',
            accentText: 'text-[#7C3AED]',
            valueColor: 'text-[#17152B] dark:text-white',
            caption: 'Active sections',
        },
        {
            title: 'Subjects',
            value: stats.assignedSubjects,
            href: null,
            icon: BookOpenCheck,
            gradientBg: 'from-indigo-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#6366F1] to-[#4F46E5]',
            iconShadow: 'shadow-indigo-500/25',
            hoverBorder: 'hover:border-indigo-300/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(99,102,241,0.18)]',
            orbColor: 'bg-[#6366F1]/[0.06]',
            accentText: 'text-[#6366F1]',
            valueColor: 'text-[#17152B] dark:text-white',
            caption: 'Assigned subjects',
        },
        {
            title: 'Total Students',
            value: stats.totalStudents,
            href: '/teacher/classes',
            icon: Users,
            gradientBg: 'from-blue-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#2563EB] to-[#3B82F6]',
            iconShadow: 'shadow-blue-500/25',
            hoverBorder: 'hover:border-blue-300/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(37,99,235,0.18)]',
            orbColor: 'bg-[#2563EB]/[0.06]',
            accentText: 'text-[#2563EB]',
            valueColor: 'text-[#17152B] dark:text-white',
            caption: 'Enrolled students',
        },
        {
            title: 'Active Homework',
            value: stats.activeHomework,
            href: '/teacher/homework',
            icon: BookOpen,
            gradientBg: 'from-pink-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#EC4899] to-[#DB2777]',
            iconShadow: 'shadow-pink-500/25',
            hoverBorder: 'hover:border-pink-300/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(236,72,153,0.18)]',
            orbColor: 'bg-[#EC4899]/[0.06]',
            accentText: 'text-[#EC4899]',
            valueColor: 'text-[#17152B] dark:text-white',
            caption: 'Published tasks',
        },
        {
            title: 'Pending Marks',
            value: stats.pendingMarks,
            href: '/teacher/exams',
            icon: Award,
            gradientBg: 'from-amber-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#F59E0B] to-[#D97706]',
            iconShadow: 'shadow-amber-500/25',
            hoverBorder: 'hover:border-amber-300/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(245,158,11,0.18)]',
            orbColor: 'bg-[#F59E0B]/[0.07]',
            accentText: 'text-amber-600',
            valueColor: 'text-amber-700',
            caption: 'Awaiting entry',
        },
    ];

    return (
        <TeacherLayout
            title="Teacher Dashboard"
            subtitle={`Welcome back, ${user.name} · Academic & Classroom Overview`}
        >
            {/* Statistics Cards Grid */}
            <section
                aria-label="Teaching Statistics"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-5"
            >
                {statCards.map((card, index) => {
                    const Icon = card.icon;
                    const cardClasses = `group relative overflow-hidden rounded-[20px] border border-slate-200/80 bg-gradient-to-br ${card.gradientBg} p-5 shadow-[0_1px_3px_rgba(23,21,43,0.03),0_8px_24px_-6px_rgba(23,21,43,0.05)] transition-all duration-300 hover:-translate-y-1 ${card.hoverBorder} ${card.hoverShadow} animate-erp-fade-up`;

                    const inner = (
                        <>
                            {/* Decorative abstract background orb */}
                            <div
                                className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full ${card.orbColor} blur-xl transition-transform duration-500 group-hover:scale-125`}
                            />
                            <div
                                className={`pointer-events-none absolute right-3 bottom-3 h-12 w-12 rounded-full border border-slate-200/30 ${card.orbColor} opacity-50`}
                            />

                            <div className="relative flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#6B7280] dark:text-slate-400">
                                        {card.title}
                                    </p>
                                    <p
                                        className={`mt-2.5 text-2xl sm:text-[28px] font-bold tracking-tight ${card.valueColor} leading-none`}
                                    >
                                        <AnimatedCounter value={card.value} />
                                    </p>
                                </div>

                                <div
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${card.iconGradient} text-white shadow-lg ${card.iconShadow} transition-transform duration-300 group-hover:scale-110`}
                                >
                                    <Icon className="h-5 w-5" />
                                </div>
                            </div>

                            <div className="relative mt-4 flex items-center justify-between gap-2 pt-3 border-t border-slate-200/60">
                                <span className="text-xs font-medium text-[#6B7280] dark:text-slate-400">
                                    {card.caption}
                                </span>
                                {card.href && (
                                    <ArrowUpRight
                                        className={`h-4 w-4 shrink-0 ${card.accentText} opacity-60 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5`}
                                    />
                                )}
                            </div>
                        </>
                    );

                    if (card.href) {
                        return (
                            <Link
                                key={card.title}
                                href={card.href}
                                style={{ animationDelay: `${index * 60}ms` }}
                                className={cardClasses}
                            >
                                {inner}
                            </Link>
                        );
                    }

                    return (
                        <div
                            key={card.title}
                            style={{ animationDelay: `${index * 60}ms` }}
                            className={cardClasses}
                        >
                            {inner}
                        </div>
                    );
                })}
            </section>

            {/* Bottom Widgets Grid: Today's Timetable & Recent Notices */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
                {/* Today's Timetable */}
                <div
                    style={{ animationDelay: '240ms' }}
                    className="lg:col-span-7 rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(23,21,43,0.03),0_8px_24px_-6px_rgba(23,21,43,0.05)] overflow-hidden flex flex-col animate-erp-fade-up"
                >
                    <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-[#7C3AED] border border-violet-100">
                                <Calendar className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                                <h2 className="text-base font-bold text-[#17152B] dark:text-white truncate">
                                    Today&apos;s Timetable
                                </h2>
                                <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                                    Your scheduled classes for today
                                </p>
                            </div>
                        </div>

                        <Link
                            href="/teacher/timetable"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200/80 bg-violet-50/70 px-3.5 py-1.5 text-xs font-semibold text-[#7C3AED] hover:bg-violet-100/70 hover:border-violet-300 transition-colors shrink-0"
                        >
                            <span>Full Schedule</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    <div className="flex-1 divide-y divide-slate-100 dark:divide-slate-800">
                        {todayTimetable.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-[#7C3AED]/70 mb-3">
                                    <Clock className="h-6 w-6" />
                                </div>
                                <p className="text-sm font-semibold text-[#17152B] dark:text-white">
                                    No classes scheduled for today.
                                </p>
                                <p className="mt-1 text-xs text-[#6B7280] dark:text-slate-400 max-w-xs">
                                    Check your full weekly timetable to view upcoming teaching periods.
                                </p>
                            </div>
                        ) : (
                            todayTimetable.map((slot) => (
                                <div
                                    key={slot.id}
                                    className="px-5 sm:px-6 py-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 hover:bg-violet-50/30 transition-colors"
                                >
                                    <div className="flex items-center gap-3.5 min-w-0">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-indigo-50 text-xs font-bold text-[#7C3AED] border border-violet-200/60">
                                            {(slot.subject?.name || 'SB').slice(0, 2).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold text-[#17152B] dark:text-white truncate">
                                                {slot.subject?.name}
                                            </p>
                                            <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate mt-0.5">
                                                {slot.school_class?.name} – Section {slot.section?.name}
                                                {slot.period?.name ? ` · ${slot.period.name}` : ''}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-200/70 bg-violet-50/70 px-3 py-1 text-xs font-semibold text-[#7C3AED] font-mono shrink-0">
                                        <Clock className="h-3.5 w-3.5 text-[#6366F1]" />
                                        <span>
                                            {slot.period?.start_time?.slice(0, 5)} – {slot.period?.end_time?.slice(0, 5)}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Recent Notices */}
                <div
                    style={{ animationDelay: '300ms' }}
                    className="lg:col-span-5 rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(23,21,43,0.03),0_8px_24px_-6px_rgba(23,21,43,0.05)] overflow-hidden flex flex-col animate-erp-fade-up"
                >
                    <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink-50 text-[#EC4899] border border-pink-100">
                                <Bell className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                                <h2 className="text-base font-bold text-[#17152B] dark:text-white truncate">
                                    Recent Notices
                                </h2>
                                <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                                    Latest school &amp; faculty announcements
                                </p>
                            </div>
                        </div>

                        <Link
                            href="/teacher/notifications"
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs font-semibold text-[#7C3AED] hover:bg-violet-50 hover:border-violet-200 transition-colors shrink-0"
                        >
                            <span>View All</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    <div className="flex-1 divide-y divide-slate-100 dark:divide-slate-800">
                        {notifications.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
                                    <Bell className="h-6 w-6" />
                                </div>
                                <p className="text-sm font-semibold text-[#17152B] dark:text-white">
                                    No recent notices.
                                </p>
                                <p className="mt-1 text-xs text-[#6B7280] dark:text-slate-400 max-w-xs">
                                    Important announcements for teachers and classes will appear here.
                                </p>
                            </div>
                        ) : (
                            notifications.map((n) => (
                                <div
                                    key={n.id}
                                    className="px-5 sm:px-6 py-4 hover:bg-slate-50/80 dark:bg-slate-800/50 transition-colors"
                                >
                                    <div className="flex items-center justify-between gap-2 mb-1.5">
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 border border-violet-200/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#7C3AED]">
                                            <span className="h-1.5 w-1.5 rounded-full bg-[#EC4899]" />
                                            {n.category}
                                        </span>
                                        {n.published_at && (
                                            <span className="text-[11px] text-[#6B7280] dark:text-slate-400">
                                                {String(n.published_at).slice(0, 10)}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm font-semibold text-[#17152B] dark:text-white leading-snug">
                                        {n.title}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </section>
        </TeacherLayout>
    );
}
