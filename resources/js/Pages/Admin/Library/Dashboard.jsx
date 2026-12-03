import { Link } from '@inertiajs/react';
import { AlertTriangle, ArrowUpRight, BookOpen, BookMarked, Clock, CreditCard, Layers, Users } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Card, { CardHeader } from '../../../Components/UI/Card';
import MiniBarChart from '../../../Components/UI/MiniBarChart';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function LibraryDashboard({ stats, popularCategories = [], recentIssues = [], recentReturns = [], recentActivities = [] }) {
    const kpis = [
        { label: 'Total Books / Copies', value: `${stats.totalBooks} / ${stats.totalCopies}`, sub: `${stats.availableBooks} available · ${stats.issuedBooks} issued`, icon: BookOpen, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950/40' },
        { label: 'Library Members', value: stats.studentMembers + stats.staffMembers, sub: `${stats.studentMembers} students · ${stats.staffMembers} staff`, icon: Users, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-950/40' },
        { label: 'Overdue / Pending', value: `${stats.overdueBooks} / ${stats.pendingReturns}`, sub: `${stats.issuedToday} issued today · ${stats.returnedToday} returned`, icon: AlertTriangle, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/40' },
        { label: 'Outstanding Fines', value: `$${Number(stats.outstandingFines || 0).toFixed(2)}`, sub: `${stats.reservedBooks} active reservations`, icon: CreditCard, color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-950/40' },
    ];

    return (
        <AdminLayout
            title="Library Dashboard"
            subtitle="Catalog inventory, circulation activity, memberships, and overdue fines"
            actions={
                <div className="flex flex-wrap gap-2">
                    <Link href="/admin/library/circulation" className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                        <span>Issue / Return</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link href="/admin/library/books" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                        <span>Manage Books</span>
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
                <Card className="lg:col-span-5" padding="p-6">
                    <CardHeader icon={Layers} title="Popular Categories" subtitle="Books per category" />
                    <div className="mt-5">
                        <MiniBarChart
                            items={popularCategories.map((c) => ({ label: c.name, value: Number(c.books_count) || 0, color: 'bg-blue-600' }))}
                            valueFormatter={(v) => `${v} books`}
                            emptyLabel="No categories configured yet."
                        />
                    </div>
                </Card>

                <Card className="lg:col-span-7">
                    <CardHeader icon={BookMarked} title="Recently Issued Books" subtitle="Latest circulation records" />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {recentIssues.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 text-center">No books issued yet.</p>
                        ) : (
                            recentIssues.map((iss) => (
                                <div key={iss.id} className="px-5 py-3.5 flex items-center justify-between text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">{iss.book?.title} <span className="font-mono text-xs text-slate-400">({iss.copy?.accession_number})</span></p>
                                        <p className="text-xs text-slate-500">Due: {iss.due_date}</p>
                                    </div>
                                    <StatusBadge status={iss.status} />
                                </div>
                            ))
                        )}
                    </div>
                </Card>
            </div>

            <Card>
                <CardHeader icon={Clock} title="Recent Library Activities" />
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {recentActivities.length === 0 ? (
                        <p className="p-6 text-sm text-slate-500 text-center">No library activities yet.</p>
                    ) : (
                        recentActivities.map((log) => (
                            <div key={log.id} className="px-5 py-3 text-sm">
                                <span className="font-semibold text-slate-900 dark:text-white capitalize">{log.action.replace('_', ' ')}: </span>
                                <span className="text-slate-600 dark:text-slate-300">{log.description}</span>
                            </div>
                        ))
                    )}
                </div>
            </Card>
        </AdminLayout>
    );
}
