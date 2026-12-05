import { Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    Award,
    Bell,
    BookOpen,
    BookOpenCheck,
    Calendar,
    CalendarRange,
    Clock,
    Library,
    MessageSquare,
    School,
    Users,
} from 'lucide-react';
import TeacherLayout from '../../Layouts/TeacherLayout';
import AnimatedCounter from '../../Components/Dashboard/AnimatedCounter';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function TeacherDashboard({
    user,
    stats,
    assignedClassesList = [],
    pendingLeavesList = [],
    recentMessages = [],
    todayTimetable = [],
    notifications = [],
}) {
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
            caption: `${stats.assignedSubjects || 0} subjects · ${stats.totalStudents || 0} students`,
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
            caption: 'Enrolled in your classes',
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
            caption: 'Exams awaiting marks',
        },
        {
            title: 'Student Leaves',
            value: stats.pendingLeaves || 0,
            href: '/teacher/leave-requests',
            icon: CalendarRange,
            gradientBg: 'from-rose-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#E11D48] to-[#F43F5E]',
            iconShadow: 'shadow-rose-500/25',
            hoverBorder: 'hover:border-rose-300/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(225,29,72,0.18)]',
            orbColor: 'bg-rose-500/[0.06]',
            accentText: 'text-rose-600',
            valueColor: 'text-rose-700',
            caption: 'Pending review',
        },
        {
            title: 'Parent Messages',
            value: stats.openMessages || 0,
            href: '/teacher/parent-messages',
            icon: MessageSquare,
            gradientBg: 'from-indigo-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#6366F1] to-[#4F46E5]',
            iconShadow: 'shadow-indigo-500/25',
            hoverBorder: 'hover:border-indigo-300/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(99,102,241,0.18)]',
            orbColor: 'bg-[#6366F1]/[0.06]',
            accentText: 'text-[#6366F1]',
            valueColor: 'text-[#17152B] dark:text-white',
            caption: 'Open parent queries',
        },
        {
            title: 'Library Books',
            value: stats.libraryIssued || 0,
            href: '/teacher/library',
            icon: Library,
            gradientBg: 'from-emerald-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#10B981] to-[#059669]',
            iconShadow: 'shadow-emerald-500/25',
            hoverBorder: 'hover:border-emerald-300/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(16,185,129,0.18)]',
            orbColor: 'bg-emerald-500/[0.06]',
            accentText: 'text-emerald-600',
            valueColor: 'text-emerald-700',
            caption: `${stats.libraryOverdue || 0} overdue`,
        },
        {
            title: 'Subjects Taught',
            value: stats.assignedSubjects || 0,
            href: '/teacher/timetable',
            icon: BookOpenCheck,
            gradientBg: 'from-cyan-50/75 via-white to-white dark:via-slate-900 dark:to-slate-900',
            iconGradient: 'from-[#06B6D4] to-[#0284C7]',
            iconShadow: 'shadow-cyan-500/25',
            hoverBorder: 'hover:border-cyan-300/80',
            hoverShadow: 'hover:shadow-[0_12px_28px_-8px_rgba(6,182,212,0.18)]',
            orbColor: 'bg-cyan-500/[0.06]',
            accentText: 'text-cyan-700',
            valueColor: 'text-[#17152B] dark:text-white',
            caption: 'Active subject allocations',
        },
    ];

    return (
        <TeacherLayout
            title="Teacher Dashboard"
            subtitle={`Welcome back, ${user.name}${user.department ? ` · ${user.department}` : ''} · Academic & Classroom Overview`}
        >
            {/* Statistics Cards Grid */}
            <section aria-label="Teaching Statistics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {statCards.map((card, index) => {
                    const Icon = card.icon;
                    return (
                        <Link
                            key={card.title}
                            href={card.href}
                            style={{ animationDelay: `${index * 45}ms` }}
                            className={`group relative overflow-hidden rounded-[20px] border border-slate-200/80 bg-gradient-to-br ${card.gradientBg} p-5 shadow-[0_1px_3px_rgba(23,21,43,0.03),0_8px_24px_-6px_rgba(23,21,43,0.05)] transition-all duration-300 hover:-translate-y-1 ${card.hoverBorder} ${card.hoverShadow} animate-erp-fade-up`}
                        >
                            <div
                                className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full ${card.orbColor} blur-xl transition-transform duration-500 group-hover:scale-125`}
                            />
                            <div className="relative flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#6B7280] dark:text-slate-400">
                                        {card.title}
                                    </p>
                                    <p className={`mt-2.5 text-2xl sm:text-[26px] font-bold tracking-tight ${card.valueColor} leading-none`}>
                                        <AnimatedCounter value={card.value} />
                                    </p>
                                </div>
                                <div
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${card.iconGradient} text-white shadow-lg ${card.iconShadow} transition-transform duration-300 group-hover:scale-110`}
                                >
                                    <Icon className="h-5 w-5" />
                                </div>
                            </div>
                            <div className="relative mt-4 flex items-center justify-between gap-2 pt-3 border-t border-slate-200/60 dark:border-slate-800">
                                <span className="text-xs font-medium text-[#6B7280] dark:text-slate-400 truncate">
                                    {card.caption}
                                </span>
                                <ArrowUpRight className={`h-4 w-4 shrink-0 ${card.accentText} opacity-60 group-hover:opacity-100`} />
                            </div>
                        </Link>
                    );
                })}
            </section>

            {/* My Assigned Classes & Subjects Table */}
            <section className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
                <div className="px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                    <div>
                        <h2 className="text-base font-bold text-[#17152B] dark:text-white">
                            My Assigned Classes &amp; Subjects
                        </h2>
                        <p className="text-xs text-[#6B7280] dark:text-slate-400">
                            Sections where you are Class Teacher or Subject Teacher
                        </p>
                    </div>
                    <Link
                        href="/teacher/classes"
                        className="text-xs font-semibold text-[#7C3AED] hover:underline inline-flex items-center gap-1"
                    >
                        <span>Open Classes</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50/90 dark:bg-slate-800/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/80 dark:border-slate-800">
                            <tr>
                                <th className="px-5 py-3.5 w-14">S No.</th>
                                <th className="px-5 py-3.5">Class &amp; Section</th>
                                <th className="px-5 py-3.5">Role</th>
                                <th className="px-5 py-3.5">Subjects</th>
                                <th className="px-5 py-3.5">Students</th>
                                <th className="px-5 py-3.5 text-right">Quick Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {assignedClassesList.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                                        No classes assigned yet.
                                    </td>
                                </tr>
                            ) : (
                                assignedClassesList.map((cls, idx) => (
                                    <tr key={cls.key} className="hover:bg-violet-50/30 dark:hover:bg-slate-800/40">
                                        <td className="px-5 py-3 text-xs font-semibold text-slate-500 tabular-nums">{idx + 1}</td>
                                        <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">
                                            {cls.class_name} – Section {cls.section_name}
                                        </td>
                                        <td className="px-5 py-3">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                    cls.is_class_teacher
                                                        ? 'bg-violet-50 text-[#7C3AED]'
                                                        : 'bg-slate-100 text-slate-600'
                                                }`}
                                            >
                                                {cls.is_class_teacher ? 'Class Teacher' : 'Subject Teacher'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 text-xs text-slate-600 dark:text-slate-300">
                                            {cls.subjects.length > 0 ? cls.subjects.join(', ') : 'All Subjects'}
                                        </td>
                                        <td className="px-5 py-3 font-bold text-[#7C3AED] tabular-nums">{cls.students_count}</td>
                                        <td className="px-5 py-3 text-right">
                                            <Link
                                                href="/teacher/attendance"
                                                className="text-xs font-semibold text-[#7C3AED] hover:underline"
                                            >
                                                Mark Attendance
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Student Leaves & Parent Messages */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
                <div className="lg:col-span-6 rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <h2 className="text-base font-bold text-[#17152B] dark:text-white">Pending Student Leaves</h2>
                        <Link href="/teacher/leave-requests" className="text-xs font-semibold text-[#7C3AED] hover:underline">
                            Review All
                        </Link>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {pendingLeavesList.length === 0 ? (
                            <p className="px-5 py-8 text-center text-xs text-slate-500">No pending student leave requests.</p>
                        ) : (
                            pendingLeavesList.map((lr) => (
                                <div key={lr.id} className="px-5 py-3.5 flex items-center justify-between gap-2 text-xs">
                                    <div className="min-w-0">
                                        <p className="font-semibold text-slate-900 dark:text-white truncate">
                                            {lr.student?.name} ({lr.leave_type})
                                        </p>
                                        <p className="text-slate-500 truncate">
                                            {lr.start_date} to {lr.end_date} · Parent: {lr.parent?.name}
                                        </p>
                                    </div>
                                    <StatusBadge status={lr.status} />
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="lg:col-span-6 rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <h2 className="text-base font-bold text-[#17152B] dark:text-white">Recent Parent Messages</h2>
                        <Link href="/teacher/parent-messages" className="text-xs font-semibold text-[#7C3AED] hover:underline">
                            Inbox &amp; Reply
                        </Link>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {recentMessages.length === 0 ? (
                            <p className="px-5 py-8 text-center text-xs text-slate-500">No parent messages yet.</p>
                        ) : (
                            recentMessages.map((msg) => (
                                <div key={msg.id} className="px-5 py-3.5 flex items-center justify-between gap-2 text-xs">
                                    <div className="min-w-0">
                                        <p className="font-semibold text-slate-900 dark:text-white truncate">{msg.subject}</p>
                                        <p className="text-slate-500 truncate">
                                            From {msg.parent?.name} · Student: {msg.student?.name}
                                        </p>
                                    </div>
                                    <StatusBadge status={msg.status} />
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </section>

            {/* Bottom Widgets Grid: Today's Timetable & Recent Notices */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
                <div className="lg:col-span-7 rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden flex flex-col">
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
                            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200/80 bg-violet-50/70 px-3.5 py-1.5 text-xs font-semibold text-[#7C3AED] hover:bg-violet-100/70 transition-colors shrink-0"
                        >
                            <span>Full Schedule</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    <div className="flex-1 divide-y divide-slate-100 dark:divide-slate-800">
                        {todayTimetable.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
                                <Clock className="h-7 w-7 text-[#7C3AED]/60 mb-2" />
                                <p className="text-sm font-semibold text-[#17152B] dark:text-white">
                                    No classes scheduled for today.
                                </p>
                            </div>
                        ) : (
                            todayTimetable.map((slot) => (
                                <div key={slot.id} className="px-5 sm:px-6 py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-sm font-bold text-[#17152B] dark:text-white truncate">
                                            {slot.subject?.name}
                                        </p>
                                        <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate mt-0.5">
                                            {slot.school_class?.name} – Section {slot.section?.name}
                                            {slot.period?.name ? ` · ${slot.period.name}` : ''}
                                        </p>
                                    </div>
                                    <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-200/70 bg-violet-50/70 px-3 py-1 text-xs font-semibold text-[#7C3AED] font-mono shrink-0">
                                        <Clock className="h-3.5 w-3.5 text-[#6366F1]" />
                                        <span>{slot.period?.start_time?.slice(0, 5)} – {slot.period?.end_time?.slice(0, 5)}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="lg:col-span-5 rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden flex flex-col">
                    <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink-50 text-[#EC4899] border border-pink-100">
                                <Bell className="h-5 w-5" />
                            </div>
                            <h2 className="text-base font-bold text-[#17152B] dark:text-white truncate">Recent Notices</h2>
                        </div>
                        <Link href="/teacher/notifications" className="text-xs font-semibold text-[#7C3AED] hover:underline">
                            View All
                        </Link>
                    </div>
                    <div className="flex-1 divide-y divide-slate-100 dark:divide-slate-800">
                        {notifications.length === 0 ? (
                            <p className="px-5 py-12 text-center text-xs text-slate-500">No recent notices.</p>
                        ) : (
                            notifications.map((n) => (
                                <div key={n.id} className="px-5 py-3.5">
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                        <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-bold uppercase text-[#7C3AED]">
                                            {n.category}
                                        </span>
                                        {n.published_at && (
                                            <span className="text-[11px] text-slate-400">{String(n.published_at).slice(0, 10)}</span>
                                        )}
                                    </div>
                                    <p className="text-sm font-semibold text-[#17152B] dark:text-white">{n.title}</p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </section>
        </TeacherLayout>
    );
}
