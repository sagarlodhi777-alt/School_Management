import { BarChart3, Clock, Wallet } from 'lucide-react';
import AccountantLayout from '../../Layouts/AccountantLayout';
import Card, { CardHeader } from '../../Components/UI/Card';
import MiniBarChart from '../../Components/UI/MiniBarChart';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function FinancialReports({ summary, pendingFees, recentPayments }) {
    return (
        <AccountantLayout title="Financial Reports" subtitle="Daily, monthly, annual collections, pending fees, and expense summaries">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card padding="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Today&apos;s Collection</p>
                    <p className="mt-2 text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">${Number(summary.dailyCollection).toFixed(2)}</p>
                </Card>
                <Card padding="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Monthly Collection</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">${Number(summary.monthlyCollection).toFixed(2)}</p>
                </Card>
                <Card padding="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Annual Collection</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">${Number(summary.annualCollection).toFixed(2)}</p>
                </Card>
                <Card padding="p-5" className="border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20">
                    <p className="text-xs font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">Total Pending Fees</p>
                    <p className="mt-2 text-2xl font-bold text-rose-800 dark:text-rose-300 tabular-nums">${Number(summary.totalPending).toFixed(2)}</p>
                </Card>
            </div>

            <Card padding="p-6">
                <CardHeader
                    icon={BarChart3}
                    iconClassName="bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900"
                    title="Collection & Pending Overview"
                    subtitle="Visual comparison of recorded fee collections against pending dues"
                />
                <div className="mt-5">
                    <MiniBarChart
                        items={[
                            { label: "Today's Collection", value: Number(summary.dailyCollection) || 0, color: 'bg-teal-500' },
                            { label: 'Monthly Collection', value: Number(summary.monthlyCollection) || 0, color: 'bg-emerald-500' },
                            { label: 'Annual Collection', value: Number(summary.annualCollection) || 0, color: 'bg-emerald-700' },
                            { label: 'Total Pending Fees', value: Number(summary.totalPending) || 0, color: 'bg-rose-500' },
                        ]}
                        valueFormatter={(v) => `$${Number(v).toFixed(2)}`}
                        emptyLabel="No financial figures recorded yet."
                    />
                </div>
            </Card>

            <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                    <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
                        <CardHeader
                            icon={Clock}
                            iconClassName="bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-900"
                            title="Pending Fee Report"
                            subtitle={`${pendingFees.length} outstanding fee item(s)`}
                        />
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {pendingFees.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 dark:text-slate-400 text-center">All student fees are settled.</p>
                        ) : (
                            pendingFees.map((fee) => (
                                <div key={fee.id} className="px-5 py-3 flex items-center justify-between text-sm hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">{fee.student?.name}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">{fee.title}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-rose-700 dark:text-rose-400 tabular-nums">${Number(fee.balance_amount).toFixed(2)}</p>
                                        <StatusBadge status={fee.status} />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </Card>

                <Card>
                    <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
                        <CardHeader
                            icon={Wallet}
                            iconClassName="bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900"
                            title="Recent Collections"
                            subtitle={`${recentPayments.length} latest receipt(s)`}
                        />
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {recentPayments.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 dark:text-slate-400 text-center">No collections yet.</p>
                        ) : (
                            recentPayments.map((pay) => (
                                <div key={pay.id} className="px-5 py-3 flex items-center justify-between text-sm hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">{pay.student?.name}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">{pay.receipt_number} · {pay.payment_date}</p>
                                    </div>
                                    <p className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">+${Number(pay.amount).toFixed(2)}</p>
                                </div>
                            ))
                        )}
                    </div>
                </Card>
            </div>
        </AccountantLayout>
    );
}
