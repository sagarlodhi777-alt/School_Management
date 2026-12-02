import AdminLayout from '../../../Layouts/AdminLayout';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function AdminFeeOverview({ summary, pendingFees, recentPayments }) {
    return (
        <AdminLayout title="Fee Collection Overview" subtitle="Centralized real-time fee collection and pending balance oversight">
            <div className="grid sm:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Billed (Net)</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">${Number(summary.totalBilled).toFixed(2)}</p>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Total Collected</p>
                    <p className="mt-2 text-2xl font-bold text-emerald-800">${Number(summary.totalCollected).toFixed(2)}</p>
                </div>
                <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">Total Pending</p>
                    <p className="mt-2 text-2xl font-bold text-rose-800">${Number(summary.totalPending).toFixed(2)}</p>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-200">
                        <h2 className="text-sm font-bold text-slate-900">Pending Fee Records</h2>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {pendingFees.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 text-center">No pending fees.</p>
                        ) : (
                            pendingFees.map((fee) => (
                                <div key={fee.id} className="px-5 py-3 flex items-center justify-between text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900">{fee.student?.name}</p>
                                        <p className="text-xs text-slate-500">{fee.title} · {fee.fee_category?.name}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-rose-700">${Number(fee.balance_amount).toFixed(2)}</p>
                                        <StatusBadge status={fee.status} />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-200">
                        <h2 className="text-sm font-bold text-slate-900">Recent Payments</h2>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {recentPayments.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 text-center">No payments recorded yet.</p>
                        ) : (
                            recentPayments.map((pay) => (
                                <div key={pay.id} className="px-5 py-3 flex items-center justify-between text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900">{pay.student?.name}</p>
                                        <p className="text-xs text-slate-500">{pay.receipt_number} · {pay.payment_date}</p>
                                    </div>
                                    <p className="font-bold text-emerald-700">+${Number(pay.amount).toFixed(2)}</p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}

