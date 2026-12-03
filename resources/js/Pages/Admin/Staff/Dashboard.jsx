import { Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    Briefcase,
    Building2,
    CalendarCheck2,
    Clock,
    CreditCard,
    Sparkles,
    UserCheck,
    Users,
} from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Card, { CardHeader } from '../../../Components/UI/Card';
import MiniBarChart from '../../../Components/UI/MiniBarChart';

export default function StaffDashboard({ stats, departmentBreakdown = [], upcomingAnniversaries = [], recentActivities = [] }) {
    const kpis = [
        { label: 'Total Staff', value: stats.totalStaff, sub: `${stats.activeStaff} active · ${stats.inactiveStaff} inactive`, icon: Users, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950/40' },
        { label: 'Teaching / Non-Teaching', value: `${stats.teachingStaff} / ${stats.nonTeachingStaff}`, sub: `${stats.departments} active departments`, icon: Briefcase, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-950/40' },
        { label: 'Present Today', value: stats.presentToday, sub: `${stats.absentToday} absent · ${stats.onLeaveToday} on leave`, icon: CalendarCheck2, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/40' },
        { label: 'Monthly Payroll', value: `$${Number(stats.monthlyPayroll || 0).toFixed(2)}`, sub: `$${Number(stats.pendingSalary || 0).toFixed(2)} pending`, icon: CreditCard, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/40' },
    ];

    return (
        <AdminLayout
            title="Staff & Payroll Dashboard"
            subtitle="Workforce overview, attendance, payroll obligations, and staff activity"
            actions={
                <div className="flex flex-wrap gap-2">
                    <Link
                        href="/admin/staff"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                        <span>Manage Staff</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                        href="/admin/payroll"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                        <span>Run Payroll</span>
                    </Link>
                </div>
            }
        >
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {kpis.map((item) => {
                    const Icon = item.icon;
                    return (
                        <Card key={item.label} padding="p-5">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{item.label}</p>
                                    <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">{item.value}</p>
                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.sub}</p>
                                </div>
                                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.bg} ${item.color}`}>
                                    <Icon className="h-5 w-5" />
                                </div>
                            </div>
                        </Card>
                    );
                })}
            </div>

            <div className="grid lg:grid-cols-12 gap-6">
                <Card className="lg:col-span-6" padding="p-6">
                    <CardHeader icon={Building2} title="Department-wise Staff" subtitle="Active staff distribution by department" />
                    <div className="mt-5">
                        <MiniBarChart
                            items={departmentBreakdown.map((d) => ({
                                label: d.name,
                                value: Number(d.staff_members_count) || 0,
                                color: 'bg-blue-600',
                            }))}
                            valueFormatter={(v) => `${v} staff`}
                            emptyLabel="No departments configured yet."
                        />
                    </div>
                </Card>

                <Card className="lg:col-span-6" padding="p-6">
                    <CardHeader icon={UserCheck} title="Workforce Distribution" subtitle="Teaching vs Non-Teaching & Attendance Today" />
                    <div className="mt-5">
                        <MiniBarChart
                            items={[
                                { label: 'Teaching Staff', value: Number(stats.teachingStaff) || 0, color: 'bg-indigo-600' },
                                { label: 'Non-Teaching Staff', value: Number(stats.nonTeachingStaff) || 0, color: 'bg-teal-600' },
                                { label: 'Present Today', value: Number(stats.presentToday) || 0, color: 'bg-emerald-500' },
                                { label: 'On Leave Today', value: Number(stats.onLeaveToday) || 0, color: 'bg-amber-500' },
                            ]}
                            valueFormatter={(v) => `${v} staff`}
                            emptyLabel="No staff records yet."
                        />
                    </div>
                </Card>
            </div>

            <div className="grid lg:grid-cols-12 gap-6">
                <Card className="lg:col-span-7">
                    <CardHeader icon={Clock} title="Recent Staff Activities" subtitle="Latest profile, leave, and payroll updates" />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {recentActivities.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 dark:text-slate-400 text-center">No recent staff activity recorded.</p>
                        ) : (
                            recentActivities.map((log) => (
                                <div key={log.id} className="px-5 py-3.5 text-sm">
                                    <p className="font-semibold text-slate-900 dark:text-white">
                                        {log.staff?.full_name} <span className="font-mono text-xs text-slate-400">({log.staff?.employee_id})</span>
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{log.description}</p>
                                </div>
                            ))
                        )}
                    </div>
                </Card>

                <Card className="lg:col-span-5">
                    <CardHeader icon={Sparkles} title="Upcoming Anniversaries & Birthdays" subtitle="Next 30 days" />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {upcomingAnniversaries.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 dark:text-slate-400 text-center">No upcoming milestones in the next 30 days.</p>
                        ) : (
                            upcomingAnniversaries.map((s) => (
                                <div key={s.id} className="px-5 py-3.5 flex items-center justify-between text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">{s.full_name}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">Joined: {s.joining_date || '—'} · DOB: {s.date_of_birth || '—'}</p>
                                    </div>
                                    <Link href={`/admin/staff/${s.id}`} className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                                        Profile
                                    </Link>
                                </div>
                            ))
                        )}
                    </div>
                </Card>
            </div>
        </AdminLayout>
    );
}
