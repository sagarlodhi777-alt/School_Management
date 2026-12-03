import { useState } from 'react';
import { router } from '@inertiajs/react';
import { BarChart3, ClipboardCheck } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Card, CardHeader } from '../../../Components/UI/Card';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';

export default function AttendanceReports({ dailyStudentStats, dailyTeacherStats, monthlyStudentSummary = [], filters }) {
    const [month, setMonth] = useState(filters.month || '');
    const [date, setDate] = useState(filters.attendance_date || '');

    const applyFilters = (nextMonth = month, nextDate = date) => {
        router.get('/admin/attendance/reports', {
            month: nextMonth || undefined,
            attendance_date: nextDate || undefined,
        }, { preserveState: true, replace: true });
    };

    const statBlocks = [
        { title: `Daily Student Attendance (${date})`, stats: dailyStudentStats },
        { title: `Daily Teacher Attendance (${date})`, stats: dailyTeacherStats },
    ];

    return (
        <AdminLayout title="Attendance Reports" subtitle="Daily and monthly student & teacher attendance analytics">
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Daily Date:</label>
                    <input type="date" value={date} onChange={(e) => { setDate(e.target.value); applyFilters(month, e.target.value); }} className="erp-input w-auto" />
                </div>
                <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Monthly Summary:</label>
                    <input type="month" value={month} onChange={(e) => { setMonth(e.target.value); applyFilters(e.target.value, date); }} className="erp-input w-auto" />
                </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 sm:gap-5">
                {statBlocks.map((block) => (
                    <Card key={block.title}>
                        <CardHeader icon={BarChart3} title={block.title} />
                        <div className="p-5 grid grid-cols-4 gap-2.5 text-center text-xs">
                            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/15 p-3">
                                <p className="font-bold text-lg text-emerald-700 dark:text-emerald-300">{block.stats.present || 0}</p>
                                <p className="text-emerald-700 dark:text-emerald-300">Present</p>
                            </div>
                            <div className="rounded-xl bg-rose-50 dark:bg-rose-500/15 p-3">
                                <p className="font-bold text-lg text-rose-700 dark:text-rose-300">{block.stats.absent || 0}</p>
                                <p className="text-rose-700 dark:text-rose-300">Absent</p>
                            </div>
                            <div className="rounded-xl bg-amber-50 dark:bg-amber-500/15 p-3">
                                <p className="font-bold text-lg text-amber-700 dark:text-amber-300">{block.stats.late || 0}</p>
                                <p className="text-amber-700 dark:text-amber-300">Late</p>
                            </div>
                            <div className="rounded-xl bg-blue-50 dark:bg-blue-500/15 p-3">
                                <p className="font-bold text-lg text-blue-700 dark:text-blue-300">{block.stats.leave || 0}</p>
                                <p className="text-blue-700 dark:text-blue-300">Leave</p>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            <DataTable
                columns={[
                    { key: 'student', label: 'Student' },
                    { key: 'class', label: 'Class' },
                    { key: 'present', label: 'Present' },
                    { key: 'absent', label: 'Absent' },
                    { key: 'late', label: 'Late' },
                    { key: 'leave', label: 'Leave' },
                    { key: 'pct', label: 'Percentage' },
                ]}
                isEmpty={monthlyStudentSummary.length === 0}
                emptyState={
                    <EmptyState
                        icon={ClipboardCheck}
                        title="No attendance records for this month."
                        description="Select another month or mark daily attendance to view student summaries."
                    />
                }
            >
                {monthlyStudentSummary.map((row) => (
                    <tr key={row.student_id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                            {row.student_name} <span className="text-xs text-slate-400">({row.admission_no})</span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{row.class_section}</td>
                        <td className="px-5 py-3.5 text-emerald-700 dark:text-emerald-400 font-semibold">{row.present_days}</td>
                        <td className="px-5 py-3.5 text-rose-700 dark:text-rose-400 font-semibold">{row.absent_days}</td>
                        <td className="px-5 py-3.5 text-amber-700 dark:text-amber-400 font-semibold">{row.late_days}</td>
                        <td className="px-5 py-3.5 text-blue-700 dark:text-blue-400 font-semibold">{row.leave_days}</td>
                        <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white tabular-nums">{row.percentage}%</td>
                    </tr>
                ))}
            </DataTable>
        </AdminLayout>
    );
}
