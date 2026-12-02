import { Link } from '@inertiajs/react';
import { Award, Bell, BookOpen, Calendar, School, Users } from 'lucide-react';
import TeacherLayout from '../../Layouts/TeacherLayout';

export default function TeacherDashboard({ user, stats, todayTimetable, notifications }) {
    return (
        <TeacherLayout title="Teacher Dashboard" subtitle={`Welcome back, ${user.name}`}>
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <Link href="/teacher/classes" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-purple-300 transition">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase text-slate-500">Assigned Classes</p>
                        <School className="h-4 w-4 text-purple-700" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{stats.assignedClasses}</p>
                </Link>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Subjects</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{stats.assignedSubjects}</p>
                </div>
                <Link href="/teacher/classes" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-purple-300 transition">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase text-slate-500">Total Students</p>
                        <Users className="h-4 w-4 text-purple-700" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{stats.totalStudents}</p>
                </Link>
                <Link href="/teacher/homework" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-purple-300 transition">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase text-slate-500">Active Homework</p>
                        <BookOpen className="h-4 w-4 text-purple-700" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{stats.activeHomework}</p>
                </Link>
                <Link href="/teacher/exams" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-purple-300 transition">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase text-slate-500">Pending Marks</p>
                        <Award className="h-4 w-4 text-amber-600" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-amber-700">{stats.pendingMarks}</p>
                </Link>
            </div>

            <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-purple-700" />
                            <h2 className="text-sm font-bold text-slate-900">Today&apos;s Timetable</h2>
                        </div>
                        <Link href="/teacher/timetable" className="text-xs font-semibold text-purple-700 hover:underline">Full Schedule</Link>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {todayTimetable.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 text-center">No classes scheduled for today.</p>
                        ) : (
                            todayTimetable.map((slot) => (
                                <div key={slot.id} className="px-5 py-3 flex items-center justify-between text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900">{slot.subject?.name}</p>
                                        <p className="text-xs text-slate-500">{slot.school_class?.name} - Section {slot.section?.name}</p>
                                    </div>
                                    <span className="font-mono text-xs text-purple-700 font-semibold">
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
                            <Bell className="h-4 w-4 text-purple-700" />
                            <h2 className="text-sm font-bold text-slate-900">Recent Notices</h2>
                        </div>
                        <Link href="/teacher/notifications" className="text-xs font-semibold text-purple-700 hover:underline">View All</Link>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {notifications.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 text-center">No recent notices.</p>
                        ) : (
                            notifications.map((n) => (
                                <div key={n.id} className="px-5 py-3 text-sm">
                                    <span className="text-[10px] font-bold uppercase text-purple-700">{n.category}</span>
                                    <p className="font-semibold text-slate-900">{n.title}</p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </TeacherLayout>
    );
}
