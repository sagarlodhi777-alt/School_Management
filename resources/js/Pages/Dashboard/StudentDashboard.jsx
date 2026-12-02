import { Link } from '@inertiajs/react';
import { Award, Bell, BookOpen, Calendar, ClipboardCheck, CreditCard } from 'lucide-react';
import StudentLayout from '../../Layouts/StudentLayout';

export default function StudentDashboard({ user, enrollment, stats, todayTimetable, notifications }) {
    return (
        <StudentLayout
            title="Student Dashboard"
            subtitle={
                enrollment
                    ? `${user.name} · ${enrollment.school_class?.name} - Section ${enrollment.section?.name}`
                    : `Welcome, ${user.name}`
            }
        >
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Link href="/student/attendance" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-emerald-300 transition">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase text-slate-500">Attendance</p>
                        <ClipboardCheck className="h-4 w-4 text-emerald-700" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-emerald-700">{stats.attendancePercentage}%</p>
                    <p className="text-xs text-slate-500 mt-0.5">{stats.attendanceTotal} total days</p>
                </Link>
                <Link href="/student/homework" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-emerald-300 transition">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase text-slate-500">Pending Homework</p>
                        <BookOpen className="h-4 w-4 text-emerald-700" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{stats.pendingHomework}</p>
                </Link>
                <Link href="/student/exams" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-emerald-300 transition">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase text-slate-500">Upcoming Exams</p>
                        <Award className="h-4 w-4 text-emerald-700" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{stats.upcomingExams}</p>
                </Link>
                <Link href="/student/fees" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-emerald-300 transition">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase text-slate-500">Pending Fee</p>
                        <CreditCard className="h-4 w-4 text-rose-600" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-rose-700">${Number(stats.pendingFee).toFixed(2)}</p>
                    <p className="text-xs text-emerald-700 mt-0.5">Paid: ${Number(stats.paidFee).toFixed(2)}</p>
                </Link>
            </div>

            <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-emerald-700" />
                            <h2 className="text-sm font-bold text-slate-900">Today&apos;s Classes</h2>
                        </div>
                        <Link href="/student/timetable" className="text-xs font-semibold text-emerald-700 hover:underline">Full Timetable</Link>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {todayTimetable.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 text-center">No classes scheduled for today.</p>
                        ) : (
                            todayTimetable.map((slot) => (
                                <div key={slot.id} className="px-5 py-3 flex items-center justify-between text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900">{slot.subject?.name}</p>
                                        <p className="text-xs text-slate-500">{slot.teacher?.name || 'Teacher'}</p>
                                    </div>
                                    <span className="font-mono text-xs text-emerald-700 font-semibold">
                                        {slot.period?.start_time?.slice(0, 5)} – {slot.period?.end_time?.slice(0, 5)}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Bell className="h-4 w-4 text-emerald-700" />
                            <h2 className="text-sm font-bold text-slate-900">Recent Notifications</h2>
                        </div>
                        <Link href="/student/notifications" className="text-xs font-semibold text-emerald-700 hover:underline">View All</Link>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {notifications.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 text-center">No notifications yet.</p>
                        ) : (
                            notifications.map((n) => (
                                <div key={n.id} className="px-5 py-3 text-sm">
                                    <span className="text-[10px] font-bold uppercase text-emerald-700">{n.category}</span>
                                    <p className="font-semibold text-slate-900">{n.title}</p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </StudentLayout>
    );
}
