import { useState } from 'react';
import { router } from '@inertiajs/react';
import { CalendarCheck2 } from 'lucide-react';
import ParentLayout from '../../Layouts/ParentLayout';
import ChildSwitcher from '../../Components/Parent/ChildSwitcher';
import Card, { CardHeader } from '../../Components/UI/Card';
import DataTable from '../../Components/UI/DataTable';
import EmptyState from '../../Components/UI/EmptyState';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function ParentAttendance({ children = [], activeChild, records = [], summary, monthlyBreakdown = [], filters }) {
    const [month, setMonth] = useState(filters?.month || '');

    const handleMonthChange = (nextMonth) => {
        setMonth(nextMonth);
        router.get('/parent/attendance', {
            student_id: activeChild?.id || undefined,
            month: nextMonth || undefined,
        }, { preserveState: true, replace: true });
    };

    return (
        <ParentLayout
            title="Attendance Overview"
            subtitle={activeChild ? `Daily & monthly attendance for ${activeChild.name}` : 'Student attendance'}
        >
            <ChildSwitcher childrenList={children} activeChild={activeChild} baseUrl="/parent/attendance" />

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                <Card padding="p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Attendance Rate</p>
                    <p className="mt-1.5 text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">{summary?.percentage ?? 0}%</p>
                </Card>
                <Card padding="p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Present</p>
                    <p className="mt-1.5 text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{summary?.present ?? 0}</p>
                </Card>
                <Card padding="p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Absent</p>
                    <p className="mt-1.5 text-2xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">{summary?.absent ?? 0}</p>
                </Card>
                <Card padding="p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Late</p>
                    <p className="mt-1.5 text-2xl font-bold text-amber-500 tabular-nums">{summary?.late ?? 0}</p>
                </Card>
                <Card padding="p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Leave</p>
                    <p className="mt-1.5 text-2xl font-bold text-sky-600 dark:text-sky-400 tabular-nums">{summary?.leave ?? 0}</p>
                </Card>
            </div>

            {monthlyBreakdown.length > 0 && (
                <Card padding="p-5">
                    <CardHeader
                        icon={CalendarCheck2}
                        iconClassName="bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900"
                        title="Monthly Attendance Calendar Summary"
                        subtitle="Based on actual recorded school days"
                    />
                    <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {monthlyBreakdown.map((m) => (
                            <button
                                key={m.month}
                                type="button"
                                onClick={() => handleMonthChange(month === m.month ? '' : m.month)}
                                className={`text-left rounded-2xl border p-3.5 transition-all ${
                                    month === m.month
                                        ? 'border-amber-400 bg-amber-50/50 dark:bg-amber-950/20'
                                        : 'border-stone-200 dark:border-slate-800 hover:border-amber-300'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="font-bold text-sm text-slate-900 dark:text-white">{m.month}</span>
                                    <span className="text-xs font-bold text-amber-700 dark:text-amber-400">{m.percentage}%</span>
                                </div>
                                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                                    P: {m.present} · A: {m.absent} · L: {m.late} · Leave: {m.leave}
                                </p>
                            </button>
                        ))}
                    </div>
                </Card>
            )}

            <Card padding="p-4" className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Filter by Month:</label>
                    <input
                        type="month"
                        value={month}
                        onChange={(e) => handleMonthChange(e.target.value)}
                        className="erp-input w-44"
                    />
                    {month && (
                        <button
                            type="button"
                            onClick={() => handleMonthChange('')}
                            className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline"
                        >
                            Clear
                        </button>
                    )}
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                    Showing {records.length} recorded school day(s)
                </span>
            </Card>

            <DataTable
                columns={[
                    { key: 'date', label: 'Date' },
                    { key: 'status', label: 'Status' },
                    { key: 'remarks', label: 'Remarks' },
                ]}
                isEmpty={records.length === 0}
                emptyState={
                    <EmptyState
                        icon={CalendarCheck2}
                        accent="gold"
                        title="No attendance records found"
                        description="Daily attendance records marked by teachers will appear here."
                    />
                }
            >
                {records.map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-900 dark:text-white">
                            {rec.attendance_date}
                        </td>
                        <td className="px-4 py-3.5"><StatusBadge status={rec.status} /></td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{rec.remarks || '—'}</td>
                    </tr>
                ))}
            </DataTable>
        </ParentLayout>
    );
}
