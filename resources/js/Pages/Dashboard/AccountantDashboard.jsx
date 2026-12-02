import { Link } from '@inertiajs/react';
import { CreditCard, Receipt, TrendingUp } from 'lucide-react';
import AccountantLayout from '../../Layouts/AccountantLayout';

export default function AccountantDashboard({ user, stats, recentPayments }) {
    const collectionPct = stats.totalFees > 0 ? Math.round((stats.totalCollected / stats.totalFees) * 100) : 0;

    return (
        <AccountantLayout title="Accountant Dashboard" subtitle={`Welcome back, ${user.name}`}>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Total Billed (Net)</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">${Number(stats.totalFees).toFixed(2)}</p>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-emerald-700">Total Collected</p>
                    <p className="mt-2 text-2xl font-bold text-emerald-800">${Number(stats.totalCollected).toFixed(2)}</p>
                </div>
                <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-rose-700">Pending Fees</p>
                    <p className="mt-2 text-2xl font-bold text-rose-800">${Number(stats.pendingFees).toFixed(2)}</p>
                </div>
                <div className="rounded-2xl border border-teal-200 bg-teal-50/40 p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase text-teal-700">Today&apos;s Collection</p>
                        <TrendingUp className="h-4 w-4 text-teal-700" />
                    </div>
                    <p className="mt-2 text-2xl font-bold text-teal-900">${Number(stats.todayCollection).toFixed(2)}</p>
                </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-slate-900">Collection Rate</h2>
                        <span className="text-xs font-bold text-teal-700">{collectionPct}%</span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full rounded-full bg-teal-700" style={{ width: `${collectionPct}%` }} />
                    </div>
                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-sm">
                        <div className="rounded-xl bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">Monthly Collection</p>
                            <p className="text-lg font-bold text-teal-700">${Number(stats.monthlyCollection).toFixed(2)}</p>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">Monthly Expenses</p>
                            <p className="text-lg font-bold text-rose-700">${Number(stats.monthlyExpenses).toFixed(2)}</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Link href="/accountant/student-fees" className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#042f2e] px-3 py-2 text-xs font-semibold text-white">
                            <CreditCard className="h-3.5 w-3.5" />
                            <span>Collect Fee</span>
                        </Link>
                        <Link href="/accountant/expenses" className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700">
                            <Receipt className="h-3.5 w-3.5" />
                            <span>Add Expense</span>
                        </Link>
                    </div>
                </div>

                <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                        <h2 className="text-sm font-bold text-slate-900">Recent Fee Receipts</h2>
                        <Link href="/accountant/reports" className="text-xs font-semibold text-teal-700 hover:underline">Financial Reports</Link>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {recentPayments.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 text-center">No payments recorded yet.</p>
                        ) : (
                            recentPayments.map((pay) => (
                                <div key={pay.id} className="px-5 py-3 flex items-center justify-between text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900">{pay.student?.name}</p>
                                        <p className="text-xs text-slate-500">{pay.receipt_number} · {pay.student_fee?.title}</p>
                                    </div>
                                    <span className="font-bold text-teal-700">+${Number(pay.amount).toFixed(2)}</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </AccountantLayout>
    );
}
