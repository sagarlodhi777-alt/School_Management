import { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    Award,
    Bell,
    BookOpen,
    Bus,
    Calendar,
    ClipboardCheck,
    Clock,
    CreditCard,
    GraduationCap,
    Library,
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
    classSubjectsList = [],
    pendingHomeworkList = [],
    upcomingExamSchedules = [],
    transportAllocation = null,
    libraryIssuedBooks = [],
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
                    ? `${user.name} · ${enrollment.school_class?.name} - Section ${enrollment.section?.name}${enrollment.roll_number ? ` (Roll #${enrollment.roll_number})` : ''}`
                    : `Welcome, ${user.name}`
            }
            headerBadge={headerBadge}
        >
            {/* Top KPI Statistics Grid */}
            <section aria-label="Student Overview" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
                {/* Attendance Card */}
                <Link
                    href="/student/attendance"
                    className="group relative overflow-hidden rounded-[20px] border border-stone-200/80 bg-gradient-to-br from-emerald-50/65 via-white to-amber-50/30 p-5 sm:p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60"
                >
                    <div className="relative flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#6B7280]">Attendance</p>
                            <p className="mt-2.5 text-2xl sm:text-[28px] font-bold tracking-tight text-emerald-700 leading-none">
                                <AnimatedCounter
                                    value={attendancePct}
                                    decimals={Number.isInteger(attendancePct) ? 0 : 1}
                                    suffix="%"
                                />
                            </p>
                        </div>
                        <div
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg shadow-emerald-500/20"
                            style={{ background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)' }}
                        >
                            <ClipboardCheck className="h-5 w-5" />
                        </div>
                    </div>
                    <div className="relative mt-3.5 space-y-2">
                        <div className="h-1.5 w-full rounded-full bg-stone-100 overflow-hidden">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-[#10B981] to-[#D4AF37] transition-all duration-700"
                                style={{ width: `${attendanceBarWidth}%` }}
                            />
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1 text-xs text-[#6B7280]">
                            <span>
                                P: {stats.attendancePresent || 0} · A: {stats.attendanceAbsent || 0} · L: {stats.attendanceLate || 0}
                            </span>
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-[#A67C00]" />
                        </div>
                    </div>
                </Link>

                {/* Pending Homework Card */}
                <Link
                    href="/student/homework"
                    className="group relative overflow-hidden rounded-[20px] border border-stone-200/80 bg-gradient-to-br from-amber-50/75 via-white to-white p-5 sm:p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/70"
                >
                    <div className="relative flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#6B7280]">Pending Homework</p>
                            <p className="mt-2.5 text-2xl sm:text-[28px] font-bold tracking-tight text-[#1F2937] leading-none">
                                <AnimatedCounter value={stats.pendingHomework} />
                            </p>
                        </div>
                        <div
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[#111827] shadow-lg shadow-amber-500/20"
                            style={{ background: 'linear-gradient(135deg, #D4AF37 0%, #F5C451 100%)' }}
                        >
                            <BookOpen className="h-5 w-5" />
                        </div>
                    </div>
                    <div className="relative mt-4 flex items-center justify-between gap-2 pt-3 border-t border-stone-200/60">
                        <span className="text-xs font-medium text-[#6B7280]">
                            {stats.subjectsCount || 0} class subjects
                        </span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#A67C00]" />
                    </div>
                </Link>

                {/* Upcoming Exams Card */}
                <Link
                    href="/student/exams"
                    className="group relative overflow-hidden rounded-[20px] border border-stone-200/80 bg-gradient-to-br from-indigo-50/65 via-white to-amber-50/25 p-5 sm:p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60"
                >
                    <div className="relative flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#6B7280]">Upcoming Exams</p>
                            <p className="mt-2.5 text-2xl sm:text-[28px] font-bold tracking-tight text-[#1F2937] leading-none">
                                <AnimatedCounter value={stats.upcomingExams} />
                            </p>
                        </div>
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/20">
                            <Award className="h-5 w-5" />
                        </div>
                    </div>
                    <div className="relative mt-4 flex items-center justify-between gap-2 pt-3 border-t border-stone-200/60">
                        <span className="text-xs font-medium text-[#6B7280]">Scheduled assessments</span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#A67C00]" />
                    </div>
                </Link>

                {/* Pending Fee Card */}
                <Link
                    href="/student/fees"
                    className="group relative overflow-hidden rounded-[20px] border border-stone-200/80 bg-gradient-to-br from-rose-50/65 via-white to-amber-50/25 p-5 sm:p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60"
                >
                    <div className="relative flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#6B7280]">Pending Fee</p>
                            <p className="mt-2.5 text-2xl sm:text-[28px] font-bold tracking-tight text-[#E11D48] leading-none">
                                <AnimatedCounter value={stats.pendingFee} prefix="$" decimals={2} />
                            </p>
                        </div>
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E11D48] to-rose-600 text-white shadow-lg shadow-rose-500/20">
                            <CreditCard className="h-5 w-5" />
                        </div>
                    </div>
                    <div className="relative mt-4 flex items-center justify-between gap-2 pt-3 border-t border-stone-200/60">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#10B981]">
                            Paid: ${formatCurrency(stats.paidFee)}
                        </span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#A67C00]" />
                    </div>
                </Link>
            </section>

            {/* Transport & Library Quick Cards */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <Link
                    href="/student/transport"
                    className="rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs hover:border-[#D4AF37]/60 transition-all"
                >
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-[#A67C00] border border-[#D4AF37]/30">
                                <Bus className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="text-sm font-bold text-[#1F2937] dark:text-white">My Transport</h2>
                                <p className="text-xs text-[#6B7280] dark:text-slate-400">
                                    {transportAllocation
                                        ? `${transportAllocation.route?.name || 'Route'} · ${transportAllocation.vehicle?.registration_number || ''}`
                                        : 'No active transport route assigned'}
                                </p>
                            </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-[#A67C00]" />
                    </div>
                    {transportAllocation && (
                        <div className="mt-3 pt-3 border-t border-stone-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex flex-wrap gap-4">
                            <span>Pickup: <strong>{transportAllocation.pickup_stop?.stop_name || '—'}</strong></span>
                            <span>Drop: <strong>{transportAllocation.drop_stop?.stop_name || '—'}</strong></span>
                        </div>
                    )}
                </Link>

                <Link
                    href="/student/library"
                    className="rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs hover:border-[#D4AF37]/60 transition-all"
                >
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111827] text-[#F5C451]">
                                <Library className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="text-sm font-bold text-[#1F2937] dark:text-white">Library Books</h2>
                                <p className="text-xs text-[#6B7280] dark:text-slate-400">
                                    {stats.libraryIssued > 0
                                        ? `${stats.libraryIssued} book(s) currently issued`
                                        : 'No books currently issued'}
                                </p>
                            </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-[#A67C00]" />
                    </div>
                    {libraryIssuedBooks.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-stone-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                            {libraryIssuedBooks.slice(0, 2).map((b) => (
                                <p key={b.id} className="truncate">
                                    <strong>{b.book?.title}</strong> · Due {b.due_date}
                                </p>
                            ))}
                        </div>
                    )}
                </Link>
            </section>

            {/* Class Subjects Table */}
            <section className="rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
                <div className="px-5 sm:px-6 py-4 border-b border-stone-100 dark:border-slate-800 flex items-center justify-between">
                    <div>
                        <h2 className="text-base font-bold text-[#1F2937] dark:text-white">My Class Subjects &amp; Teachers</h2>
                        <p className="text-xs text-[#6B7280] dark:text-slate-400">Subjects mapped to your enrolled class</p>
                    </div>
                    <Link href="/student/academics" className="text-xs font-semibold text-[#A67C00] hover:underline">
                        Academic Profile
                    </Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#F8F7F2] dark:bg-slate-800/70 text-[11px] font-bold uppercase tracking-wider text-[#6B7280] border-b border-stone-200 dark:border-slate-800">
                            <tr>
                                <th className="px-5 py-3.5 w-14">S No.</th>
                                <th className="px-5 py-3.5">Subject</th>
                                <th className="px-5 py-3.5">Code</th>
                                <th className="px-5 py-3.5">Type</th>
                                <th className="px-5 py-3.5">Assigned Teacher</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 dark:divide-slate-800">
                            {classSubjectsList.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                                        No subjects mapped for your class yet.
                                    </td>
                                </tr>
                            ) : (
                                classSubjectsList.map((sub, idx) => (
                                    <tr key={sub.id} className="hover:bg-amber-50/25">
                                        <td className="px-5 py-3 text-xs font-semibold text-slate-500 tabular-nums">{idx + 1}</td>
                                        <td className="px-5 py-3 font-semibold text-[#1F2937] dark:text-white">{sub.name}</td>
                                        <td className="px-5 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">{sub.code}</td>
                                        <td className="px-5 py-3 capitalize text-xs text-slate-600 dark:text-slate-300">{sub.type}</td>
                                        <td className="px-5 py-3 text-slate-700 dark:text-slate-300">{sub.teacher || 'TBA'}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Pending Homework & Upcoming Exams */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
                <div className="lg:col-span-6 rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-stone-100 dark:border-slate-800 flex items-center justify-between">
                        <h2 className="text-base font-bold text-[#1F2937] dark:text-white">Pending Homework Tasks</h2>
                        <Link href="/student/homework" className="text-xs font-semibold text-[#A67C00] hover:underline">
                            Open Homework
                        </Link>
                    </div>
                    <div className="divide-y divide-stone-100 dark:divide-slate-800">
                        {pendingHomeworkList.length === 0 ? (
                            <p className="px-5 py-8 text-center text-xs text-slate-500">No pending homework tasks.</p>
                        ) : (
                            pendingHomeworkList.map((hw) => (
                                <div key={hw.id} className="px-5 py-3.5 flex items-center justify-between gap-2 text-xs">
                                    <div className="min-w-0">
                                        <p className="font-semibold text-[#1F2937] dark:text-white truncate">{hw.title}</p>
                                        <p className="text-slate-500">{hw.subject?.name}</p>
                                    </div>
                                    <span className="font-semibold text-amber-700 shrink-0">Due {hw.submission_date}</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="lg:col-span-6 rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-stone-100 dark:border-slate-800 flex items-center justify-between">
                        <h2 className="text-base font-bold text-[#1F2937] dark:text-white">Upcoming Exam Dates</h2>
                        <Link href="/student/exams" className="text-xs font-semibold text-[#A67C00] hover:underline">
                            All Exams
                        </Link>
                    </div>
                    <div className="divide-y divide-stone-100 dark:divide-slate-800">
                        {upcomingExamSchedules.length === 0 ? (
                            <p className="px-5 py-8 text-center text-xs text-slate-500">No upcoming exam schedules.</p>
                        ) : (
                            upcomingExamSchedules.map((sch) => (
                                <div key={sch.id} className="px-5 py-3.5 flex items-center justify-between gap-2 text-xs">
                                    <div className="min-w-0">
                                        <p className="font-semibold text-[#1F2937] dark:text-white truncate">
                                            {sch.subject?.name} · {sch.examination?.name}
                                        </p>
                                        <p className="text-slate-500">{sch.room_number ? `Room ${sch.room_number}` : 'Exam Hall'}</p>
                                    </div>
                                    <span className="font-semibold text-indigo-700 shrink-0">{sch.exam_date}</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </section>

            {/* Bottom Widgets Grid: Today's Classes & Recent Notifications */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
                <div className="lg:col-span-7 rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden flex flex-col">
                    <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-stone-100 dark:border-slate-800 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#A67C00] border border-[#D4AF37]/30">
                                <Calendar className="h-5 w-5" />
                            </div>
                            <h2 className="text-base font-bold text-[#1F2937] dark:text-white truncate">Today&apos;s Classes</h2>
                        </div>
                        <Link href="/student/timetable" className="text-xs font-semibold text-[#A67C00] hover:underline">
                            Full Timetable
                        </Link>
                    </div>
                    <div className="flex-1 divide-y divide-stone-100 dark:divide-slate-800">
                        {todayTimetable.length === 0 ? (
                            <p className="px-5 py-12 text-center text-xs text-slate-500">No classes scheduled for today.</p>
                        ) : (
                            todayTimetable.map((slot) => (
                                <div key={slot.id} className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-sm font-bold text-[#1F2937] dark:text-white truncate">{slot.subject?.name}</p>
                                        <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                                            {slot.teacher?.name || 'Teacher'} {slot.period?.name ? `· ${slot.period.name}` : ''}
                                        </p>
                                    </div>
                                    <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/35 bg-amber-50/70 px-3 py-1 text-xs font-semibold text-[#A67C00] font-mono shrink-0">
                                        <Clock className="h-3.5 w-3.5 text-[#D4AF37]" />
                                        <span>{slot.period?.start_time?.slice(0, 5)} – {slot.period?.end_time?.slice(0, 5)}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="lg:col-span-5 rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden flex flex-col">
                    <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-stone-100 dark:border-slate-800 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#111827] text-[#F5C451]">
                                <Bell className="h-5 w-5" />
                            </div>
                            <h2 className="text-base font-bold text-[#1F2937] dark:text-white truncate">Recent Notifications</h2>
                        </div>
                        <Link href="/student/notifications" className="text-xs font-semibold text-[#A67C00] hover:underline">
                            View All
                        </Link>
                    </div>
                    <div className="flex-1 divide-y divide-stone-100 dark:divide-slate-800">
                        {notifications.length === 0 ? (
                            <p className="px-5 py-12 text-center text-xs text-slate-500">No notifications yet.</p>
                        ) : (
                            notifications.map((n) => (
                                <div key={n.id} className="px-5 py-3.5">
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase text-[#A67C00]">
                                            {n.category}
                                        </span>
                                        {n.published_at && (
                                            <span className="text-[11px] text-slate-400">{String(n.published_at).slice(0, 10)}</span>
                                        )}
                                    </div>
                                    <p className="text-sm font-semibold text-[#1F2937] dark:text-white">{n.title}</p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </section>
        </StudentLayout>
    );
}
