import { Link } from '@inertiajs/react';
import { Award, Calendar, CreditCard, School, UserCheck, Users } from 'lucide-react';
import AdminLayout from '../../Layouts/AdminLayout';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function AdminDashboard({ user, stats, recentPayments, upcomingExams }) {
    const collectionPct = stats.totalBilled > 0 ? Math.round((stats.totalCollected / stats.totalBilled) * 100) : 0;

    return (
        <AdminLayout title="Admin Dashboard" subtitle={`Welcome back, ${user.name} · Academic Year: ${stats.currentYear}`}>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Link href="/admin/students" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-blue-300 transition">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase text-slate-500">Active Students</p>
                        <Users className="h-4 w-4 text-blue-700" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{stats.totalStudents}</p>
                </Link>
                <Link href="/admin/teachers" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-blue-300 transition">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase text-slate-500">Active Teachers</p>
                        <UserCheck className="h-4 w-4 text-blue-700" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{stats.totalTeachers}</p>
                </Link>
                <Link href="/admin/academic/classes" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-blue-300 transition">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase text-slate-500">Active Classes</p>
                        <School className="h-4 w-4 text-blue-700" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{stats.totalClasses}</p>
                </Link>
                <Link href="/admin/fees/overview" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-blue-300 transition">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase text-slate-500">Fee Collected</p>
                        <CreditCard className="h-4 w-4 text-emerald-600" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-emerald-700">${Number(stats.totalCollected).toFixed(2)}</p>
                    <p className="text-xs text-rose-600 mt-0.5">Pending: ${Number(stats.totalPending).toFixed(2)}</p>
                </Link>
            </div>

            <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-slate-900">Fee Collection Progress</h2>
                        <span className="text-xs font-bold text-blue-700">{collectionPct}%</span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full rounded-full bg-[#0b1736]" style={{ width: `${collectionPct}%` }} />
                    </div>
                    <div className="pt-2 border-t border-slate-100">
                        <h3 className="text-xs font-semibold uppercase text-slate-500 mb-3">Today&apos;s Student Attendance</h3>
                        <div className="grid grid-cols-3 gap-3 text-center text-xs">
                            <div className="rounded-xl bg-emerald-50 p-3"><p className="text-lg font-bold text-emerald-700">{stats.todayPresent}</p><p className="text-emerald-700">Present</p></div>
                            <div className="rounded-xl bg-rose-50 p-3"><p className="text-lg font-bold text-rose-700">{stats.todayAbsent}</p><p className="text-rose-700">Absent</p></div>
                            <div className="rounded-xl bg-amber-50 p-3"><p className="text-lg font-bold text-amber-700">{stats.todayLate}</p><p className="text-amber-700">Late</p></div>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                        <h2 className="text-sm font-bold text-slate-900">Recent Fee Payments</h2>
                        <Link href="/admin/fees/overview" className="text-xs font-semibold text-blue-700 hover:underline">View All</Link>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {recentPayments.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 text-center">No fee payments recorded yet.</p>
                        ) : (
                            recentPayments.map((pay) => (
                                <div key={pay.id} className="px-5 py-3 flex items-center justify-between text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900">{pay.student?.name}</p>
                                        <p className="text-xs text-slate-500">{pay.receipt_number} · {pay.payment_date}</p>
                                    </div>
                                    <span className="font-bold text-emerald-700">+${Number(pay.amount).toFixed(2)}</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Award className="h-4 w-4 text-blue-700" />
                        <h2 className="text-sm font-bold text-slate-900">Examinations</h2>
                    </div>
                    <Link href="/admin/exams" className="text-xs font-semibold text-blue-700 hover:underline">Manage Exams</Link>
                </div>
                <div className="divide-y divide-slate-100">
                    {upcomingExams.length === 0 ? (
                        <p className="p-6 text-sm text-slate-500 text-center">No examinations scheduled yet.</p>
                    ) : (
                        upcomingExams.map((exam) => (
                            <div key={exam.id} className="px-5 py-3 flex items-center justify-between text-sm">
                                <div>
                                    <p className="font-semibold text-slate-900">{exam.name}</p>
                                    <p className="text-xs text-slate-500 flex items-center gap-1"><Calendar className="h-3 w-3" /> {exam.start_date} – {exam.end_date}</p>
                                </div>
                                <StatusBadge status={exam.results_published ? 'published' : exam.status} />
                            </div>
                        ))
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
