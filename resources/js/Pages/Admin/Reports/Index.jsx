import { Award, BarChart3, BookOpen, CheckCircle2, CreditCard, School, Users } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import AnimatedCounter from '../../../Components/Dashboard/AnimatedCounter';
import { Card, CardHeader } from '../../../Components/UI/Card';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import MiniBarChart from '../../../Components/UI/MiniBarChart';

export default function AdminReports({ analytics, classWiseStudents = [] }) {
    const kpiCards = [
        {
            label: 'Students',
            value: analytics.students.total,
            sub: `${analytics.students.active} active · ${analytics.students.transferred} transferred`,
            icon: Users,
            gradient: 'from-blue-50/75 via-white to-white dark:from-blue-950/30 dark:via-slate-900 dark:to-slate-900',
            iconCls: 'bg-blue-600 text-white',
            valCls: 'text-slate-900 dark:text-white',
        },
        {
            label: 'Teachers',
            value: analytics.teachers.total,
            sub: `${analytics.teachers.active} active faculty`,
            icon: Award,
            gradient: 'from-indigo-50/75 via-white to-white dark:from-indigo-950/30 dark:via-slate-900 dark:to-slate-900',
            iconCls: 'bg-indigo-600 text-white',
            valCls: 'text-slate-900 dark:text-white',
        },
        {
            label: 'Attendance Rate',
            value: analytics.attendance.present_rate,
            suffix: '%',
            decimals: Number.isInteger(Number(analytics.attendance.present_rate)) ? 0 : 1,
            sub: `${analytics.attendance.total_records} total records`,
            icon: CheckCircle2,
            gradient: 'from-emerald-50/75 via-white to-white dark:from-emerald-950/30 dark:via-slate-900 dark:to-slate-900',
            iconCls: 'bg-emerald-600 text-white',
            valCls: 'text-emerald-700 dark:text-emerald-400',
        },
        {
            label: 'Fee Collected',
            value: analytics.finance.total_collected,
            prefix: '$',
            decimals: 2,
            sub: `Pending: $${Number(analytics.finance.total_pending).toFixed(2)}`,
            icon: CreditCard,
            gradient: 'from-cyan-50/75 via-white to-white dark:from-cyan-950/30 dark:via-slate-900 dark:to-slate-900',
            iconCls: 'bg-cyan-600 text-white',
            valCls: 'text-blue-700 dark:text-blue-400',
        },
    ];

    const enrollmentChartItems = classWiseStudents.map((c) => ({
        label: `${c.name} (${c.code})`,
        value: c.enrolled_students,
        color: '#2563EB',
    }));

    return (
        <AdminLayout
            title="Reports & Analytics"
            subtitle="Institution-wide student, teacher, attendance, academic, and financial reports"
        >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {kpiCards.map((card, i) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.label}
                            style={{ animationDelay: `${i * 50}ms` }}
                            className={`rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-gradient-to-br ${card.gradient} p-5 shadow-xs animate-erp-fade-up`}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        {card.label}
                                    </p>
                                    <p className={`mt-2 text-2xl font-bold ${card.valCls}`}>
                                        <AnimatedCounter
                                            value={card.value}
                                            prefix={card.prefix || ''}
                                            suffix={card.suffix || ''}
                                            decimals={card.decimals || 0}
                                        />
                                    </p>
                                </div>
                                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.iconCls}`}>
                                    <Icon className="h-5 w-5" />
                                </span>
                            </div>
                            <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">{card.sub}</p>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7">
                    <DataTable
                        columns={[
                            { key: 'class', label: 'Class' },
                            { key: 'sections', label: 'Sections' },
                            { key: 'enrolled', label: 'Enrolled Students' },
                        ]}
                        isEmpty={classWiseStudents.length === 0}
                        emptyState={
                            <EmptyState
                                icon={School}
                                title="No active classes found."
                                description="Create classes and enroll students to view class-wise analytics."
                            />
                        }
                    >
                        {classWiseStudents.map((c) => (
                            <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                                <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                                    {c.name} <span className="font-mono text-xs text-slate-400">({c.code})</span>
                                </td>
                                <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{c.sections_count}</td>
                                <td className="px-5 py-3.5 font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                                    {c.enrolled_students}
                                </td>
                            </tr>
                        ))}
                    </DataTable>
                </div>

                <div className="lg:col-span-5 space-y-6">
                    <Card>
                        <CardHeader icon={BarChart3} title="Enrollment Distribution" subtitle="Enrolled students per active class" />
                        <div className="p-5 sm:p-6">
                            <MiniBarChart items={enrollmentChartItems} emptyLabel="No enrolled students across classes yet." />
                        </div>
                    </Card>

                    <Card>
                        <CardHeader icon={BookOpen} title="Academic & Financial Summary" />
                        <div className="p-5 sm:p-6 grid grid-cols-2 gap-3.5 text-sm">
                            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
                                <p className="text-xs text-slate-500 dark:text-slate-400">Active Classes</p>
                                <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{analytics.academics.classes}</p>
                            </div>
                            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
                                <p className="text-xs text-slate-500 dark:text-slate-400">Active Subjects</p>
                                <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{analytics.academics.subjects}</p>
                            </div>
                            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
                                <p className="text-xs text-slate-500 dark:text-slate-400">Homework Issued</p>
                                <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{analytics.academics.homeworks}</p>
                            </div>
                            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
                                <p className="text-xs text-slate-500 dark:text-slate-400">Examinations</p>
                                <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{analytics.academics.examinations}</p>
                            </div>
                            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
                                <p className="text-xs text-slate-500 dark:text-slate-400">Total Billed</p>
                                <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">${Number(analytics.finance.total_billed).toFixed(2)}</p>
                            </div>
                            <div className="rounded-xl bg-rose-50/70 dark:bg-rose-500/10 p-3.5">
                                <p className="text-xs text-rose-600 dark:text-rose-400">Total Expenses</p>
                                <p className="mt-1 text-lg font-bold text-rose-700 dark:text-rose-400">${Number(analytics.finance.total_expenses).toFixed(2)}</p>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
}
