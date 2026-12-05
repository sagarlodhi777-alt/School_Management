import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Calendar, CheckCircle2, ClipboardCheck, Clock, FileCheck2, XCircle } from 'lucide-react';
import StudentLayout from '../../Layouts/StudentLayout';
import StatusBadge from '../../Components/UI/StatusBadge';
import AnimatedCounter from '../../Components/Dashboard/AnimatedCounter';
import StudentEmptyState from '../../Components/Student/StudentEmptyState';

export default function StudentAttendance({ records = [], summary, filters }) {
    const [month, setMonth] = useState(filters.month || '');

    const summaryCards = [
        {
            label: 'Attendance %',
            value: summary.percentage,
            suffix: '%',
            decimals: Number.isInteger(Number(summary.percentage)) ? 0 : 1,
            icon: ClipboardCheck,
            gradient: 'from-emerald-50/75 via-white to-amber-50/30',
            valueColor: 'text-emerald-700',
            iconBg: 'bg-gradient-to-br from-[#10B981] to-emerald-600 text-white',
        },
        {
            label: 'Present',
            value: summary.present,
            icon: CheckCircle2,
            gradient: 'from-white via-white to-emerald-50/30',
            valueColor: 'text-[#10B981]',
            iconBg: 'bg-emerald-50 text-[#10B981] border border-emerald-200/70',
        },
        {
            label: 'Absent',
            value: summary.absent,
            icon: XCircle,
            gradient: 'from-white via-white to-rose-50/30',
            valueColor: 'text-[#E11D48]',
            iconBg: 'bg-rose-50 text-[#E11D48] border border-rose-200/70',
        },
        {
            label: 'Late',
            value: summary.late,
            icon: Clock,
            gradient: 'from-white via-white to-amber-50/30',
            valueColor: 'text-[#F59E0B]',
            iconBg: 'bg-amber-50 text-[#F59E0B] border border-amber-200/70',
        },
        {
            label: 'Leave',
            value: summary.leave,
            icon: FileCheck2,
            gradient: 'from-white via-white to-blue-50/30',
            valueColor: 'text-[#3B82F6]',
            iconBg: 'bg-blue-50 text-[#3B82F6] border border-blue-200/70',
        },
    ];

    return (
        <StudentLayout
            title="My Attendance"
            subtitle="Daily attendance history and overall attendance percentage"
        >
            {/* Attendance Summary Cards */}
            <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
                {summaryCards.map((card, index) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.label}
                            style={{ animationDelay: `${index * 50}ms` }}
                            className={`rounded-[20px] border border-stone-200/80 bg-gradient-to-br ${card.gradient} p-4 sm:p-5 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4AF37]/50 animate-erp-fade-up`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#6B7280] dark:text-slate-400">
                                    {card.label}
                                </p>
                                <span
                                    className={`flex h-7 w-7 items-center justify-center rounded-lg ${card.iconBg}`}
                                >
                                    <Icon className="h-3.5 w-3.5" />
                                </span>
                            </div>
                            <p className={`mt-2.5 text-2xl font-bold tracking-tight ${card.valueColor}`}>
                                <AnimatedCounter
                                    value={card.value}
                                    decimals={card.decimals || 0}
                                    suffix={card.suffix || ''}
                                />
                            </p>
                        </div>
                    );
                })}
            </section>

            {/* Attendance History Table */}
            <section
                style={{ animationDelay: '200ms' }}
                className="rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] overflow-hidden animate-erp-fade-up"
            >
                <div className="px-5 sm:px-6 py-4 border-b border-stone-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-stone-50/40">
                    <div className="flex items-center gap-2.5">
                        <Calendar className="h-4 w-4 text-[#D4AF37]" />
                        <h2 className="text-sm font-bold text-[#1F2937] dark:text-white">Attendance History</h2>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <label
                            htmlFor="attendance-month-filter"
                            className="text-xs font-semibold text-[#6B7280] dark:text-slate-400"
                        >
                            Filter Month:
                        </label>
                        <input
                            id="attendance-month-filter"
                            type="month"
                            value={month}
                            onChange={(e) => {
                                setMonth(e.target.value);
                                router.get(
                                    '/student/attendance',
                                    { month: e.target.value || undefined },
                                    { preserveState: true, replace: true }
                                );
                            }}
                            className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs sm:text-sm text-[#1F2937] dark:text-white focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20 transition-all"
                        />
                        {month && (
                            <button
                                type="button"
                                onClick={() => {
                                    setMonth('');
                                    router.get(
                                        '/student/attendance',
                                        {},
                                        { preserveState: true, replace: true }
                                    );
                                }}
                                className="rounded-lg border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-[#6B7280] dark:text-slate-400 hover:text-[#1F2937] dark:text-white hover:bg-stone-50 dark:bg-slate-800/60 transition-colors"
                            >
                                Clear
                            </button>
                        )}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#F8F7F2] text-[11px] font-bold uppercase tracking-wider text-[#6B7280] dark:text-slate-400 border-b border-stone-200 dark:border-slate-800/80">
                            <tr>
                                <th className="px-5 sm:px-6 py-3.5 w-14">S No.</th>
                                <th className="px-5 sm:px-6 py-3.5">Date</th>
                                <th className="px-5 sm:px-6 py-3.5">Status</th>
                                <th className="px-5 sm:px-6 py-3.5">Remarks</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 dark:divide-slate-800">
                            {records.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="p-6">
                                        <StudentEmptyState
                                            icon={ClipboardCheck}
                                            title="No attendance records found."
                                            description={
                                                month
                                                    ? 'Try clearing or selecting another month filter.'
                                                    : 'Your daily attendance entries will appear here once recorded.'
                                            }
                                        />
                                    </td>
                                </tr>
                            ) : (
                                records.map((rec, idx) => (
                                    <tr
                                        key={rec.id}
                                        className="hover:bg-amber-50/25 transition-colors"
                                    >
                                        <td className="px-5 sm:px-6 py-3.5 text-xs font-semibold text-[#6B7280] dark:text-slate-400 tabular-nums whitespace-nowrap">
                                            {idx + 1}
                                        </td>
                                        <td className="px-5 sm:px-6 py-3.5 font-semibold text-[#1F2937] dark:text-white whitespace-nowrap">
                                            {rec.attendance_date}
                                        </td>
                                        <td className="px-5 sm:px-6 py-3.5 whitespace-nowrap">
                                            <StatusBadge status={rec.status} />
                                        </td>
                                        <td className="px-5 sm:px-6 py-3.5 text-[#6B7280] dark:text-slate-400">
                                            {rec.remarks || '—'}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </StudentLayout>
    );
}
