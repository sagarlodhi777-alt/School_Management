import AdminLayout from '../../../Layouts/AdminLayout';

export default function AdminReports({ analytics, classWiseStudents }) {
    return (
        <AdminLayout title="Reports & Analytics" subtitle="Institution-wide student, teacher, attendance, academic, and financial reports">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Students</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{analytics.students.total}</p>
                    <p className="mt-1 text-xs text-slate-500">{analytics.students.active} active · {analytics.students.transferred} transferred</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Teachers</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{analytics.teachers.total}</p>
                    <p className="mt-1 text-xs text-slate-500">{analytics.teachers.active} active faculty</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Attendance Rate</p>
                    <p className="mt-2 text-2xl font-bold text-emerald-700">{analytics.attendance.present_rate}%</p>
                    <p className="mt-1 text-xs text-slate-500">{analytics.attendance.total_records} total records</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Fee Collected</p>
                    <p className="mt-2 text-2xl font-bold text-blue-700">${Number(analytics.finance.total_collected).toFixed(2)}</p>
                    <p className="mt-1 text-xs text-rose-600">Pending: ${Number(analytics.finance.total_pending).toFixed(2)}</p>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-200">
                        <h2 className="text-sm font-bold text-slate-900">Class-wise Student Enrollment Report</h2>
                    </div>
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3">Class</th>
                                <th className="px-5 py-3">Sections</th>
                                <th className="px-5 py-3">Enrolled Students</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {classWiseStudents.map((c) => (
                                <tr key={c.id}>
                                    <td className="px-5 py-3 font-semibold text-slate-900">{c.name} <span className="font-mono text-xs text-slate-400">({c.code})</span></td>
                                    <td className="px-5 py-3 text-slate-600">{c.sections_count}</td>
                                    <td className="px-5 py-3 font-bold text-blue-700">{c.enrolled_students}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
                    <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">Academic &amp; Financial Summary</h2>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Active Classes</p><p className="text-lg font-bold text-slate-900">{analytics.academics.classes}</p></div>
                        <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Active Subjects</p><p className="text-lg font-bold text-slate-900">{analytics.academics.subjects}</p></div>
                        <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Homework Issued</p><p className="text-lg font-bold text-slate-900">{analytics.academics.homeworks}</p></div>
                        <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Examinations</p><p className="text-lg font-bold text-slate-900">{analytics.academics.examinations}</p></div>
                        <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Total Billed</p><p className="text-lg font-bold text-slate-900">${Number(analytics.finance.total_billed).toFixed(2)}</p></div>
                        <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Total Expenses</p><p className="text-lg font-bold text-rose-700">${Number(analytics.finance.total_expenses).toFixed(2)}</p></div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}

