import { Link } from '@inertiajs/react';
import { Printer } from 'lucide-react';
import StudentLayout from '../../Layouts/StudentLayout';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function StudentFees({ fees, payments, summary }) {
    return (
        <StudentLayout title="Fees & Receipts" subtitle="Track your fee invoices, paid amounts, pending balances, and receipts">
            <div className="grid sm:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-slate-500">Total Fee (Net)</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">${Number(summary.totalFee).toFixed(2)}</p>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-emerald-700">Paid Fee</p>
                    <p className="mt-2 text-2xl font-bold text-emerald-800">${Number(summary.paidFee).toFixed(2)}</p>
                </div>
                <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5 shadow-xs">
                    <p className="text-xs font-semibold uppercase text-rose-700">Pending Fee</p>
                    <p className="mt-2 text-2xl font-bold text-rose-800">${Number(summary.pendingFee).toFixed(2)}</p>
                </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200">
                    <h2 className="text-sm font-bold text-slate-900">Fee Records</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3">Fee Title</th>
                                <th className="px-5 py-3">Net Amount</th>
                                <th className="px-5 py-3">Paid</th>
                                <th className="px-5 py-3">Pending</th>
                                <th className="px-5 py-3">Due Date</th>
                                <th className="px-5 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {fees.length === 0 ? (
                                <tr><td colSpan={6} className="px-5 py-8 text-center text-slate-500">No fees assigned yet.</td></tr>
                            ) : (
                                fees.map((fee) => (
                                    <tr key={fee.id}>
                                        <td className="px-5 py-3 font-semibold text-slate-900">{fee.title} <span className="text-xs text-slate-400">({fee.fee_category?.name})</span></td>
                                        <td className="px-5 py-3 font-medium text-slate-900">${Number(fee.net_amount).toFixed(2)}</td>
                                        <td className="px-5 py-3 text-emerald-700 font-semibold">${Number(fee.paid_amount).toFixed(2)}</td>
                                        <td className="px-5 py-3 text-rose-700 font-bold">${Number(fee.balance_amount).toFixed(2)}</td>
                                        <td className="px-5 py-3 text-slate-600">{fee.due_date || '—'}</td>
                                        <td className="px-5 py-3"><StatusBadge status={fee.status} /></td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200">
                    <h2 className="text-sm font-bold text-slate-900">Payment History &amp; Receipts</h2>
                </div>
                <div className="divide-y divide-slate-100">
                    {payments.length === 0 ? (
                        <p className="p-6 text-sm text-slate-500 text-center">No payments recorded yet.</p>
                    ) : (
                        payments.map((pay) => (
                            <div key={pay.id} className="px-5 py-3.5 flex items-center justify-between text-sm">
                                <div>
                                    <p className="font-semibold text-slate-900">{pay.student_fee?.title}</p>
                                    <p className="text-xs text-slate-500">{pay.receipt_number} · {pay.payment_date} · {pay.payment_method}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="font-bold text-emerald-700">${Number(pay.amount).toFixed(2)}</span>
                                    <Link href={`/student/fees/receipts/${pay.id}`} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                        <Printer className="h-3.5 w-3.5" />
                                        <span>Receipt</span>
                                    </Link>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </StudentLayout>
    );
}

