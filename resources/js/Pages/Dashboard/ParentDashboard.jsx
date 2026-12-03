import { Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    Award,
    Bell,
    BookOpen,
    Calendar,
    CalendarCheck2,
    CreditCard,
    GraduationCap,
    Sparkles,
    Users,
} from 'lucide-react';
import ParentLayout from '../../Layouts/ParentLayout';
import ChildSwitcher from '../../Components/Parent/ChildSwitcher';
import Card, { CardHeader } from '../../Components/UI/Card';
import MiniBarChart from '../../Components/UI/MiniBarChart';
import StatusBadge from '../../Components/UI/StatusBadge';

function formatCurrency(amount) {
    return Number(amount || 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

export default function ParentDashboard({
    user,
    currentYear,
    children = [],
    activeChild,
    attendanceSummary,
    monthlyAttendance = [],
    latestResult,
    feeSummary,
    upcomingDues = [],
    recentPayments = [],
    upcomingHomework = [],
    upcomingExams = [],
    notifications = [],
}) {
    const enr = activeChild?.current_enrollment;

    return (
        <ParentLayout
            title={`Welcome back, ${user?.name || 'Parent'}`}
            subtitle={`Academic Year: ${currentYear} · Family & Academic Overview`}
        >
            {/* Welcome & Profile Banner */}
            <section className="rounded-[24px] bg-gradient-to-r from-[#070B19] via-[#0B1120] to-[#1E293B] border border-amber-400/20 p-6 sm:p-7 text-white shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1.5">
                        <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 border border-amber-400/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Academic Year {currentYear}</span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                            {user?.name}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-300">
                            {user?.email}
                            {user?.phone ? ` · ${user.phone}` : ''}
                            {user?.occupation ? ` · ${user.occupation}` : ''}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="rounded-2xl bg-white/5 border border-white/10 px-4 py-2.5 text-center">
                            <p className="text-[11px] uppercase tracking-wider text-slate-400">Linked Children</p>
                            <p className="text-lg font-bold text-amber-300 tabular-nums">{children.length}</p>
                        </div>
                        <Link
                            href="/parent/leave-requests"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:from-amber-400 hover:to-amber-500 transition-all"
                        >
                            <span>Apply Leave</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Children Overview Cards */}
            <section className="space-y-3">
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-2">
                        <Users className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                        <span>My Linked Children</span>
                    </h2>
                    <Link href="/parent/children" className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline">
                        View All Profiles
                    </Link>
                </div>

                {children.length === 0 ? (
                    <Card padding="p-6" className="text-center text-sm text-slate-500 dark:text-slate-400">
                        No students are currently linked to your parent account. Please contact the school administration.
                    </Card>
                ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {children.map((child) => {
                            const childEnr = child.current_enrollment;
                            const isSelected = activeChild?.id === child.id;
                            return (
                                <Link
                                    key={child.id}
                                    href={`/parent/dashboard?student_id=${child.id}`}
                                    className={`rounded-[20px] border p-5 transition-all flex flex-col justify-between gap-4 ${
                                        isSelected
                                            ? 'border-amber-400 bg-amber-50/40 dark:bg-amber-950/20 shadow-md'
                                            : 'border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-amber-300 dark:hover:border-amber-700'
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B1120] to-[#1E293B] text-amber-300 font-bold text-sm">
                                                {(child.name || 'S').slice(0, 2).toUpperCase()}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="font-bold text-slate-900 dark:text-white truncate">{child.name}</p>
                                                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">{child.admission_no}</p>
                                            </div>
                                        </div>
                                        <StatusBadge status={child.status} />
                                    </div>

                                    <div className="grid grid-cols-3 gap-2 pt-3 border-t border-stone-100 dark:border-slate-800 text-xs">
                                        <div>
                                            <p className="text-slate-400">Class</p>
                                            <p className="font-semibold text-slate-800 dark:text-slate-200">{childEnr?.school_class?.name || '—'}</p>
                                        </div>
                                        <div>
                                            <p className="text-slate-400">Section</p>
                                            <p className="font-semibold text-slate-800 dark:text-slate-200">{childEnr?.section?.name || '—'}</p>
                                        </div>
                                        <div>
                                            <p className="text-slate-400">Roll No</p>
                                            <p className="font-semibold text-slate-800 dark:text-slate-200">{childEnr?.roll_number || '—'}</p>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </section>

            {activeChild && (
                <>
                    <ChildSwitcher childrenList={children} activeChild={activeChild} baseUrl="/parent/dashboard" />

                    {/* Attendance + Fee Overview */}
                    <section className="grid lg:grid-cols-12 gap-6">
                        <Card className="lg:col-span-6">
                            <CardHeader
                                icon={CalendarCheck2}
                                iconClassName="bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900"
                                title="Attendance Overview"
                                subtitle={`${activeChild.name} · ${enr?.school_class?.name || 'Unenrolled'}`}
                                action={
                                    <Link href={`/parent/attendance?student_id=${activeChild.id}`} className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline">
                                        Details
                                    </Link>
                                }
                            />
                            <div className="p-5 sm:p-6 space-y-5">
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                    <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50 p-3">
                                        <p className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">Rate</p>
                                        <p className="mt-1 text-xl font-bold text-amber-700 dark:text-amber-400 tabular-nums">{attendanceSummary?.percentage ?? 0}%</p>
                                    </div>
                                    <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50 p-3">
                                        <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">Present</p>
                                        <p className="mt-1 text-xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">{attendanceSummary?.present ?? 0}</p>
                                    </div>
                                    <div className="rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-900/50 p-3">
                                        <p className="text-[11px] font-semibold text-rose-700 dark:text-rose-300">Absent</p>
                                        <p className="mt-1 text-xl font-bold text-rose-700 dark:text-rose-400 tabular-nums">{attendanceSummary?.absent ?? 0}</p>
                                    </div>
                                    <div className="rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/70 dark:border-sky-900/50 p-3">
                                        <p className="text-[11px] font-semibold text-sky-700 dark:text-sky-300">Leave</p>
                                        <p className="mt-1 text-xl font-bold text-sky-700 dark:text-sky-400 tabular-nums">{attendanceSummary?.leave ?? 0}</p>
                                    </div>
                                </div>

                                <MiniBarChart
                                    items={monthlyAttendance.slice(0, 4).map((m) => ({
                                        label: m.month,
                                        value: m.percentage,
                                        color: 'bg-amber-500',
                                    }))}
                                    valueFormatter={(v) => `${v}%`}
                                    emptyLabel="No monthly attendance records available yet."
                                />
                            </div>
                        </Card>

                        <Card className="lg:col-span-6">
                            <CardHeader
                                icon={CreditCard}
                                iconClassName="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900"
                                title="Fee Overview"
                                subtitle="Applicable fees, payments & outstanding balance"
                                action={
                                    <Link href={`/parent/fees?student_id=${activeChild.id}`} className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline">
                                        Full Ledger
                                    </Link>
                                }
                            />
                            <div className="p-5 sm:p-6 space-y-5">
                                <div className="grid grid-cols-3 gap-3">
                                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-3">
                                        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Applicable</p>
                                        <p className="mt-1 text-base sm:text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                                            ${formatCurrency(feeSummary?.totalApplicable)}
                                        </p>
                                    </div>
                                    <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50 p-3">
                                        <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">Paid</p>
                                        <p className="mt-1 text-base sm:text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                            ${formatCurrency(feeSummary?.totalPaid)}
                                        </p>
                                    </div>
                                    <div className="rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-900/50 p-3">
                                        <p className="text-[11px] font-semibold text-rose-700 dark:text-rose-300">Outstanding</p>
                                        <p className="mt-1 text-base sm:text-lg font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                                            ${formatCurrency(feeSummary?.outstanding)}
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Recent Transactions
                                    </p>
                                    {recentPayments.length === 0 ? (
                                        <p className="text-xs text-slate-500 dark:text-slate-400">No fee payments recorded yet.</p>
                                    ) : (
                                        <div className="divide-y divide-stone-100 dark:divide-slate-800 rounded-xl border border-stone-100 dark:border-slate-800">
                                            {recentPayments.map((pay) => (
                                                <div key={pay.id} className="px-3.5 py-2.5 flex items-center justify-between text-xs">
                                                    <div>
                                                        <p className="font-semibold text-slate-900 dark:text-white">{pay.student_fee?.title || pay.receipt_number}</p>
                                                        <p className="text-slate-500 dark:text-slate-400">{pay.payment_date} · {pay.receipt_number}</p>
                                                    </div>
                                                    <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">+${formatCurrency(pay.amount)}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Card>
                    </section>

                    {/* Academic Performance + Upcoming Activities */}
                    <section className="grid lg:grid-cols-12 gap-6">
                        <Card className="lg:col-span-6">
                            <CardHeader
                                icon={Award}
                                iconClassName="bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900"
                                title="Academic Performance"
                                subtitle={latestResult ? `${latestResult.name} (${latestResult.percentage}% · ${latestResult.grade || 'N/A'})` : 'Latest published examination'}
                                action={
                                    <Link href={`/parent/exams?student_id=${activeChild.id}`} className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline">
                                        All Results
                                    </Link>
                                }
                            />
                            <div className="p-5 sm:p-6">
                                {!latestResult ? (
                                    <p className="text-sm text-slate-500 dark:text-slate-400">
                                        No published examination results available for this student yet.
                                    </p>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/50 px-4 py-3 text-xs">
                                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                Total: {latestResult.obtained_marks} / {latestResult.total_marks}
                                            </span>
                                            <span className="font-bold text-amber-700 dark:text-amber-400">
                                                {latestResult.percentage}% {latestResult.grade ? `(${latestResult.grade})` : ''}
                                            </span>
                                        </div>
                                        <div className="divide-y divide-stone-100 dark:divide-slate-800">
                                            {latestResult.subjects.map((sub) => (
                                                <div key={sub.schedule_id} className="py-2.5 flex items-center justify-between text-xs sm:text-sm">
                                                    <span className="font-medium text-slate-800 dark:text-slate-200">{sub.subject_name}</span>
                                                    <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                                                        {sub.is_absent ? 'Absent' : `${sub.marks_obtained ?? '—'} / ${sub.full_marks}`}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </Card>

                        <Card className="lg:col-span-6">
                            <CardHeader
                                icon={Calendar}
                                iconClassName="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900"
                                title="Upcoming Activities & Notices"
                                subtitle="Homework deadlines, exams & school announcements"
                            />
                            <div className="p-5 sm:p-6 space-y-4">
                                <div className="space-y-2">
                                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                        <BookOpen className="h-3.5 w-3.5 text-amber-600" />
                                        <span>Homework Deadlines</span>
                                    </p>
                                    {upcomingHomework.length === 0 ? (
                                        <p className="text-xs text-slate-500 dark:text-slate-400">No upcoming homework deadlines.</p>
                                    ) : (
                                        upcomingHomework.map((hw) => (
                                            <div key={hw.id} className="rounded-xl border border-stone-100 dark:border-slate-800 px-3.5 py-2.5 flex items-center justify-between text-xs">
                                                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">{hw.title} ({hw.subject?.name})</span>
                                                <span className="text-amber-700 dark:text-amber-400 font-semibold shrink-0 ml-2">Due {hw.submission_date}</span>
                                            </div>
                                        ))
                                    )}
                                </div>

                                <div className="space-y-2 pt-2 border-t border-stone-100 dark:border-slate-800">
                                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                        <Bell className="h-3.5 w-3.5 text-amber-600" />
                                        <span>Recent Announcements</span>
                                    </p>
                                    {notifications.length === 0 ? (
                                        <p className="text-xs text-slate-500 dark:text-slate-400">No recent announcements.</p>
                                    ) : (
                                        notifications.slice(0, 3).map((n) => (
                                            <div key={n.id} className="rounded-xl border border-stone-100 dark:border-slate-800 px-3.5 py-2.5 text-xs">
                                                <p className="font-semibold text-slate-900 dark:text-white">{n.title}</p>
                                                <p className="text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">{n.message}</p>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </Card>
                    </section>
                </>
            )}
        </ParentLayout>
    );
}
