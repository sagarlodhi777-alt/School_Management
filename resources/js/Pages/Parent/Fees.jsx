import { Link } from '@inertiajs/react';
import { CreditCard, Info, Printer, Receipt } from 'lucide-react';
import ParentLayout from '../../Layouts/ParentLayout';
import ChildSwitcher from '../../Components/Parent/ChildSwitcher';
import Card, { CardHeader } from '../../Components/UI/Card';
import DataTable from '../../Components/UI/DataTable';
import EmptyState from '../../Components/UI/EmptyState';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function ParentFees({ children = [], activeChild, fees = [], payments = [], summary, onlinePaymentConfigured }) {
    return (
        <ParentLayout
            title="Fees & Payment History"
            subtitle={activeChild ? `Fee ledger and receipts for ${activeChild.name}` : 'Fee overview'}
        >
            <ChildSwitcher childrenList={children} activeChild={activeChild} baseUrl="/parent/fees" />

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card padding="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Applicable</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">${Number(summary?.totalApplicable || 0).toFixed(2)}</p>
                    {Number(summary?.totalDiscount || 0) > 0 && (
                        <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">Includes ${Number(summary.totalDiscount).toFixed(2)} discount</p>
                    )}
                </Card>
                <Card padding="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Paid</p>
                    <p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">${Number(summary?.totalPaid || 0).toFixed(2)}</p>
                </Card>
                <Card padding="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Outstanding Balance</p>
                    <p className="mt-2 text-2xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">${Number(summary?.outstanding || 0).toFixed(2)}</p>
                </Card>
                <Card padding="p-5" className="flex flex-col justify-between">
                    <div className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                        <Info className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
                        <span>
                            {onlinePaymentConfigured
                                ? 'Online payment gateway is active.'
                                : 'Online payment gateway is not configured. Please pay at the school accounts office.'}
                        </span>
                    </div>
                </Card>
            </div>

            <DataTable
                columns={[
                    { key: 'title', label: 'Fee Structure' },
                    { key: 'year', label: 'Academic Year' },
                    { key: 'due', label: 'Due Date' },
                    { key: 'applicable', label: 'Applicable' },
                    { key: 'paid', label: 'Paid' },
                    { key: 'balance', label: 'Balance' },
                    { key: 'status', label: 'Status' },
                ]}
                isEmpty={fees.length === 0}
                emptyState={
                    <EmptyState
                        icon={CreditCard}
                        accent="gold"
                        title="No fees assigned"
                        description="Assigned fee structures for this student will appear here."
                    />
                }
            >
                {fees.map((fee) => (
                    <tr key={fee.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3.5">
                            <p className="font-semibold text-slate-900 dark:text-white">{fee.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{fee.fee_category?.name}</p>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{fee.academic_year?.name || '—'}</td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">{fee.due_date || '—'}</td>
                        <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white tabular-nums">
                            ${Number(fee.net_amount).toFixed(2)}
                            {Number(fee.discount_amount) > 0 && (
                                <span className="block text-[11px] font-normal text-emerald-600 dark:text-emerald-400">
                                    -${Number(fee.discount_amount).toFixed(2)} disc
                                </span>
                            )}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">${Number(fee.paid_amount).toFixed(2)}</td>
                        <td className="px-4 py-3.5 font-bold text-rose-600 dark:text-rose-400 tabular-nums">${Number(fee.balance_amount).toFixed(2)}</td>
                        <td className="px-4 py-3.5"><StatusBadge status={fee.status} /></td>
                    </tr>
                ))}
            </DataTable>

            <Card>
                <div className="p-5 border-b border-stone-100 dark:border-slate-800">
                    <CardHeader
                        icon={Receipt}
                        iconClassName="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900"
                        title="Payment History & Receipts"
                        subtitle={`${payments.length} recorded payment(s)`}
                    />
                </div>
                <div className="divide-y divide-stone-100 dark:divide-slate-800">
                    {payments.length === 0 ? (
                        <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">No payments recorded yet.</p>
                    ) : (
                        payments.map((pay) => (
                            <div key={pay.id} className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm">
                                <div>
                                    <p className="font-semibold text-slate-900 dark:text-white">{pay.student_fee?.title || 'Fee Payment'}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {pay.receipt_number} · {pay.payment_date} · <span className="capitalize">{pay.payment_method.replace('_', ' ')}</span>
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">+${Number(pay.amount).toFixed(2)}</span>
                                    <Link
                                        href={`/parent/fees/receipts/${pay.id}`}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                                    >
                                        <Printer className="h-3.5 w-3.5" />
                                        <span>Receipt</span>
                                    </Link>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </Card>
        </ParentLayout>
    );
}
