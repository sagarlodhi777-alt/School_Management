import { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function AttendanceReports({ dailyStudentStats, dailyTeacherStats, monthlyStudentSummary, filters }) {
    const [month, setMonth] = useState(filters.month || '');
    const [date, setDate] = useState(filters.attendance_date || '');

    const applyFilters = (nextMonth = month, nextDate = date) => {
        router.get('/admin/attendance/reports', {
            month: nextMonth || undefined,
            attendance_date: nextDate || undefined,
        }, { preserveState: true, replace: true });
    };

    return (
        <AdminLayout title="Attendance Reports" subtitle="Daily and monthly student & teacher attendance analytics">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-slate-600">Daily Date:</label>
                    <input type="date" value={date} onChange={(e) => { setDate(e.target.value); applyFilters(month, e.target.value); }} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm" />
                </div>
                <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-slate-600">Monthly Summary:</label>
                    <input type="month" value={month} onChange={(e) => { setMonth(e.target.value); applyFilters(e.target.value, date); }} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm" />
                </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <h2 className="text-sm font-bold text-slate-900">Daily Student Attendance ({date})</h2>
                    <div className="mt-3 grid grid-cols-4 gap-2 text-center text-xs">
                        <div className="rounded-xl bg-emerald-50 p-2.5"><p className="font-bold text-lg text-emerald-700">{dailyStudentStats.present || 0}</p><p className="text-emerald-700">Present</p></div>
                        <div className="rounded-xl bg-rose-50 p-2.5"><p className="font-bold text-lg text-rose-700">{dailyStudentStats.absent || 0}</p><p className="text-rose-700">Absent</p></div>
                        <div className="rounded-xl bg-amber-50 p-2.5"><p className="font-bold text-lg text-amber-700">{dailyStudentStats.late || 0}</p><p className="text-amber-700">Late</p></div>
                        <div className="rounded-xl bg-blue-50 p-2.5"><p className="font-bold text-lg text-blue-700">{dailyStudentStats.leave || 0}</p><p className="text-blue-700">Leave</p></div>
                    </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <h2 className="text-sm font-bold text-slate-900">Daily Teacher Attendance ({date})</h2>
                    <div className="mt-3 grid grid-cols-4 gap-2 text-center text-xs">
                        <div className="rounded-xl bg-emerald-50 p-2.5"><p className="font-bold text-lg text-emerald-700">{dailyTeacherStats.present || 0}</p><p className="text-emerald-700">Present</p></div>
                        <div className="rounded-xl bg-rose-50 p-2.5"><p className="font-bold text-lg text-rose-700">{dailyTeacherStats.absent || 0}</p><p className="text-rose-700">Absent</p></div>
                        <div className="rounded-xl bg-amber-50 p-2.5"><p className="font-bold text-lg text-amber-700">{dailyTeacherStats.late || 0}</p><p className="text-amber-700">Late</p></div>
                        <div className="rounded-xl bg-blue-50 p-2.5"><p className="font-bold text-lg text-blue-700">{dailyTeacherStats.leave || 0}</p><p className="text-blue-700">Leave</p></div>
                    </div>
                </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200">
                    <h2 className="text-sm font-bold text-slate-900">Monthly Student Attendance Report ({month})</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3.5">Student</th>
                                <th className="px-5 py-3.5">Class</th>
                                <th className="px-5 py-3.5">Present</th>
                                <th className="px-5 py-3.5">Absent</th>
                                <th className="px-5 py-3.5">Late</th>
                                <th className="px-5 py-3.5">Leave</th>
                                <th className="px-5 py-3.5">Percentage</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {monthlyStudentSummary.length === 0 ? (
                                <tr><td colSpan={7} className="px-5 py-10 text-center text-slate-500">No attendance records for this month.</td></tr>
                            ) : (
                                monthlyStudentSummary.map((row) => (
                                    <tr key={row.student_id}>
                                        <td className="px-5 py-3 font-semibold text-slate-900">{row.student_name} <span className="text-xs text-slate-400">({row.admission_no})</span></td>
                                        <td className="px-5 py-3 text-slate-600">{row.class_section}</td>
                                        <td className="px-5 py-3 text-emerald-700 font-semibold">{row.present_days}</td>
                                        <td className="px-5 py-3 text-rose-700 font-semibold">{row.absent_days}</td>
                                        <td className="px-5 py-3 text-amber-700 font-semibold">{row.late_days}</td>
                                        <td className="px-5 py-3 text-blue-700 font-semibold">{row.leave_days}</td>
                                        <td className="px-5 py-3 font-bold text-slate-900">{row.percentage}%</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}

