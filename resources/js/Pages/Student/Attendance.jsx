import { useState } from 'react';
import { router } from '@inertiajs/react';
import StudentLayout from '../../Layouts/StudentLayout';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function StudentAttendance({ records, summary, filters }) {
    const [month, setMonth] = useState(filters.month || '');

    return (
        <StudentLayout title="My Attendance" subtitle="Daily attendance history and overall attendance percentage">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-emerald-700">Attendance %</p>
                    <p className="mt-1 text-2xl font-bold text-emerald-900">{summary.percentage}%</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Present</p>
                    <p className="mt-1 text-2xl font-bold text-emerald-700">{summary.present}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Absent</p>
                    <p className="mt-1 text-2xl font-bold text-rose-700">{summary.absent}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Late</p>
                    <p className="mt-1 text-2xl font-bold text-amber-700">{summary.late}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Leave</p>
                    <p className="mt-1 text-2xl font-bold text-blue-700">{summary.leave}</p>
                </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex items-center gap-3">
                    <label className="text-xs font-semibold text-slate-600">Filter Month:</label>
                    <input
                        type="month"
                        value={month}
                        onChange={(e) => {
                            setMonth(e.target.value);
                            router.get('/student/attendance', { month: e.target.value || undefined }, { preserveState: true, replace: true });
                        }}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm"
                    />
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3.5">Date</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5">Remarks</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {records.length === 0 ? (
                                <tr><td colSpan={3} className="px-5 py-10 text-center text-slate-500">No attendance records found.</td></tr>
                            ) : (
                                records.map((rec) => (
                                    <tr key={rec.id}>
                                        <td className="px-5 py-3 font-medium text-slate-900">{rec.attendance_date}</td>
                                        <td className="px-5 py-3"><StatusBadge status={rec.status} /></td>
                                        <td className="px-5 py-3 text-slate-600">{rec.remarks || '—'}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </StudentLayout>
    );
}

