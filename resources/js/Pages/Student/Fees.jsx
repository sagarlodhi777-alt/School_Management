import { Link } from '@inertiajs/react';
import { CheckCircle2, Clock, CreditCard, Printer, Receipt, Wallet } from 'lucide-react';
import StudentLayout from '../../Layouts/StudentLayout';
import StatusBadge from '../../Components/UI/StatusBadge';
import AnimatedCounter from '../../Components/Dashboard/AnimatedCounter';
import StudentEmptyState from '../../Components/Student/StudentEmptyState';

function formatCurrency(amount) {
    return Number(amount || 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

export default function StudentFees({ fees = [], payments = [], summary }) {
    return (
        <StudentLayout
            title="Fees & Receipts"
            subtitle="Track your fee invoices, paid amounts, pending balances, and receipts"
        >
            {/* Financial Summary Cards */}
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                <div className="group relative overflow-hidden rounded-[20px] border border-stone-200/80 bg-gradient-to-br from-amber-50/70 via-white to-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60 animate-erp-fade-up">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#6B7280] dark:text-slate-400">
                                Total Fee (Net)
                            </p>
                            <p className="mt-2.5 text-2xl sm:text-[28px] font-bold tracking-tight text-[#1F2937] dark:text-white leading-none">
                                <AnimatedCounter value={summary.totalFee} prefix="$" decimals={2} />
                            </p>
                        </div>
                        <div
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[#111827] dark:text-white shadow-md shadow-amber-500/20"
                            style={{ background: 'linear-gradient(135deg, #D4AF37 0%, #F5C451 100%)' }}
                        >
                            <Wallet className="h-5 w-5" />
                        </div>
                    </div>
                </div>

                <div
                    style={{ animationDelay: '60ms' }}
                    className="group relative overflow-hidden rounded-[20px] border border-stone-200/80 bg-gradient-to-br from-emerald-50/65 via-white to-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60 animate-erp-fade-up"
                >
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#6B7280] dark:text-slate-400">
                                Paid Fee
                            </p>
                            <p className="mt-2.5 text-2xl sm:text-[28px] font-bold tracking-tight text-emerald-700 leading-none">
                                <AnimatedCounter value={summary.paidFee} prefix="$" decimals={2} />
                            </p>
                        </div>
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#10B981] to-emerald-600 text-white shadow-md shadow-emerald-500/20">
                            <CheckCircle2 className="h-5 w-5" />
                        </div>
                    </div>
                </div>

                <div
                    style={{ animationDelay: '120ms' }}
                    className="group relative overflow-hidden rounded-[20px] border border-stone-200/80 bg-gradient-to-br from-rose-50/65 via-white to-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60 animate-erp-fade-up"
                >
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#6B7280] dark:text-slate-400">
                                Pending Fee
                            </p>
                            <p className="mt-2.5 text-2xl sm:text-[28px] font-bold tracking-tight text-[#E11D48] leading-none">
                                <AnimatedCounter value={summary.pendingFee} prefix="$" decimals={2} />
                            </p>
                        </div>
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E11D48] to-rose-600 text-white shadow-md shadow-rose-500/20">
                            <Clock className="h-5 w-5" />
                        </div>
                    </div>
                </div>
            </section>

            {/* Fee Records Table */}
            <section
                style={{ animationDelay: '180ms' }}
                className="rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] overflow-hidden animate-erp-fade-up"
            >
                <div className="px-5 sm:px-6 py-4 border-b border-stone-100 dark:border-slate-800 flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 border border-[#D4AF37]/30 text-[#A67C00]">
                        <CreditCard className="h-4 w-4" />
                    </div>
                    <h2 className="text-base font-bold text-[#1F2937] dark:text-white">Fee Records</h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#F8F7F2] text-[11px] font-bold uppercase tracking-wider text-[#6B7280] dark:text-slate-400 border-b border-stone-200 dark:border-slate-800/80">
                            <tr>
                                <th className="px-5 sm:px-6 py-3.5 w-14">S No.</th>
                                <th className="px-5 sm:px-6 py-3.5">Fee Title</th>
                                <th className="px-5 sm:px-6 py-3.5">Net Amount</th>
                                <th className="px-5 sm:px-6 py-3.5">Paid</th>
                                <th className="px-5 sm:px-6 py-3.5">Pending</th>
                                <th className="px-5 sm:px-6 py-3.5">Due Date</th>
                                <th className="px-5 sm:px-6 py-3.5">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 dark:divide-slate-800">
                            {fees.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="p-6">
                                        <StudentEmptyState
                                            icon={CreditCard}
                                            title="No fees assigned yet."
                                        />
                                    </td>
                                </tr>
                            ) : (
                                fees.map((fee, idx) => (
                                    <tr
                                        key={fee.id}
                                        className="hover:bg-amber-50/25 transition-colors"
                                    >
                                        <td className="px-5 sm:px-6 py-3.5 text-xs font-semibold text-[#6B7280] dark:text-slate-400 tabular-nums whitespace-nowrap">
                                            {idx + 1}
                                        </td>
                                        <td className="px-5 sm:px-6 py-3.5 font-semibold text-[#1F2937] dark:text-white">
                                            {fee.title}{' '}
                                            {fee.fee_category?.name && (
                                                <span className="text-xs font-normal text-[#6B7280] dark:text-slate-400">
                                                    ({fee.fee_category.name})
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-5 sm:px-6 py-3.5 font-medium text-[#1F2937] dark:text-white tabular-nums">
                                            ${formatCurrency(fee.net_amount)}
                                        </td>
                                        <td className="px-5 sm:px-6 py-3.5 font-semibold text-[#10B981] tabular-nums">
                                            ${formatCurrency(fee.paid_amount)}
                                        </td>
                                        <td className="px-5 sm:px-6 py-3.5 font-bold text-[#E11D48] tabular-nums">
                                            ${formatCurrency(fee.balance_amount)}
                                        </td>
                                        <td className="px-5 sm:px-6 py-3.5 text-[#6B7280] dark:text-slate-400 whitespace-nowrap">
                                            {fee.due_date || '—'}
                                        </td>
                                        <td className="px-5 sm:px-6 py-3.5 whitespace-nowrap">
                                            <StatusBadge status={fee.status} />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Payment History & Receipts */}
            <section
                style={{ animationDelay: '240ms' }}
                className="rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] overflow-hidden animate-erp-fade-up"
            >
                <div className="px-5 sm:px-6 py-4 border-b border-stone-100 dark:border-slate-800 flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111827] text-[#F5C451]">
                        <Receipt className="h-4 w-4" />
                    </div>
                    <h2 className="text-base font-bold text-[#1F2937] dark:text-white">
                        Payment History &amp; Receipts
                    </h2>
                </div>

                <div className="divide-y divide-stone-100 dark:divide-slate-800">
                    {payments.length === 0 ? (
                        <div className="p-6">
                            <StudentEmptyState
                                icon={Receipt}
                                title="No payments recorded yet."
                                description="Your official fee receipts will appear here once payments are processed."
                            />
                        </div>
                    ) : (
                        payments.map((pay) => (
                            <div
                                key={pay.id}
                                className="px-5 sm:px-6 py-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 hover:bg-amber-50/25 transition-colors"
                            >
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-[#1F2937] dark:text-white truncate">
                                        {pay.student_fee?.title}
                                    </p>
                                    <p className="text-xs text-[#6B7280] dark:text-slate-400 mt-0.5 capitalize">
                                        {pay.receipt_number} · {pay.payment_date} ·{' '}
                                        {pay.payment_method?.replace('_', ' ')}
                                    </p>
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                    <span className="text-sm font-bold text-[#10B981] tabular-nums">
                                        ${formatCurrency(pay.amount)}
                                    </span>
                                    <Link
                                        href={`/student/fees/receipts/${pay.id}`}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/35 bg-amber-50/70 px-3 py-1.5 text-xs font-semibold text-[#A67C00] hover:bg-amber-100/70 transition-colors"
                                    >
                                        <Printer className="h-3.5 w-3.5" />
                                        <span>Receipt</span>
                                    </Link>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </section>
        </StudentLayout>
    );
}
