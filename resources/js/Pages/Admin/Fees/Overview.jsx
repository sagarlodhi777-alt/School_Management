import { CheckCircle2, Clock, CreditCard, Receipt, Wallet } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import AnimatedCounter from '../../../Components/Dashboard/AnimatedCounter';
import { Card, CardHeader } from '../../../Components/UI/Card';
import EmptyState from '../../../Components/UI/EmptyState';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function AdminFeeOverview({ summary, pendingFees = [], recentPayments = [] }) {
    return (
        <AdminLayout title="Fee Collection Overview" subtitle="Centralized real-time fee collection and pending balance oversight">
            <div className="grid sm:grid-cols-3 gap-4 sm:gap-5">
                <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs animate-erp-fade-up">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Billed (Net)</p>
                            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                                <AnimatedCounter value={summary.totalBilled} prefix="$" decimals={2} />
                            </p>
                        </div>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400">
                            <Wallet className="h-5 w-5" />
                        </span>
                    </div>
                </div>

                <div className="rounded-[20px] border border-emerald-200/80 dark:border-emerald-500/30 bg-emerald-50/40 dark:bg-emerald-500/10 p-5 shadow-xs animate-erp-fade-up">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">Total Collected</p>
                            <p className="mt-2 text-2xl font-bold text-emerald-800 dark:text-emerald-300">
                                <AnimatedCounter value={summary.totalCollected} prefix="$" decimals={2} />
                            </p>
                        </div>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                            <CheckCircle2 className="h-5 w-5" />
                        </span>
                    </div>
                </div>

                <div className="rounded-[20px] border border-rose-200/80 dark:border-rose-500/30 bg-rose-50/40 dark:bg-rose-500/10 p-5 shadow-xs animate-erp-fade-up">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">Total Pending</p>
                            <p className="mt-2 text-2xl font-bold text-rose-800 dark:text-rose-300">
                                <AnimatedCounter value={summary.totalPending} prefix="$" decimals={2} />
                            </p>
                        </div>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-600 text-white">
                            <Clock className="h-5 w-5" />
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                <Card className="overflow-hidden">
                    <CardHeader icon={CreditCard} title="Pending Fee Records" />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {pendingFees.length === 0 ? (
                            <div className="p-6">
                                <EmptyState icon={CreditCard} title="No pending fees." />
                            </div>
                        ) : (
                            pendingFees.map((fee) => (
                                <div key={fee.id} className="px-5 py-3.5 flex items-center justify-between text-sm hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">{fee.student?.name}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">{fee.title} · {fee.fee_category?.name}</p>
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

                <Card className="overflow-hidden">
                    <CardHeader icon={Receipt} title="Recent Payments" />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {recentPayments.length === 0 ? (
                            <div className="p-6">
                                <EmptyState icon={Receipt} title="No payments recorded yet." />
                            </div>
                        ) : (
                            recentPayments.map((pay) => (
                                <div key={pay.id} className="px-5 py-3.5 flex items-center justify-between text-sm hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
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
        </AdminLayout>
    );
}
