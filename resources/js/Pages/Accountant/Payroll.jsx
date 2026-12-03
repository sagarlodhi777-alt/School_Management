import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { CreditCard, Printer, X } from 'lucide-react';
import AccountantLayout from '../../Layouts/AccountantLayout';
import Button from '../../Components/UI/Button';
import DataTable from '../../Components/UI/DataTable';
import EmptyState from '../../Components/UI/EmptyState';
import FormField from '../../Components/UI/FormField';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function AccountantPayroll({ payrolls, filters }) {
    const [month, setMonth] = useState(filters?.month || new Date().getMonth() + 1);
    const [year, setYear] = useState(filters?.year || new Date().getFullYear());
    const [payTarget, setPayTarget] = useState(null);

    const payForm = useForm({
        payment_date: new Date().toISOString().slice(0, 10),
        payment_method: 'bank_transfer',
        transaction_reference: '',
        remarks: '',
    });

    const applyFilters = (nextMonth = month, nextYear = year) => {
        router.get('/accountant/payroll', { month: nextMonth, year: nextYear }, { preserveState: true, replace: true });
    };

    return (
        <AccountantLayout title="Staff Payroll Disbursement" subtitle="Record salary payments for approved payrolls and sync with Expenses">
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-3">
                <select value={month} onChange={(e) => { setMonth(Number(e.target.value)); applyFilters(Number(e.target.value), year); }} className="erp-input w-36">
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => <option key={m} value={m}>Month {m}</option>)}
                </select>
                <input type="number" value={year} onChange={(e) => { setYear(Number(e.target.value)); applyFilters(month, Number(e.target.value)); }} className="erp-input w-28" />
            </div>

            <DataTable
                columns={[
                    { key: 'staff', label: 'Employee' },
                    { key: 'gross', label: 'Gross' },
                    { key: 'net', label: 'Net Salary' },
                    { key: 'status', label: 'Status' },
                    { key: 'actions', label: 'Actions', className: 'text-right' },
                ]}
                isEmpty={payrolls.data.length === 0}
                emptyState={<EmptyState icon={CreditCard} accent="emerald" title="No approved payrolls" description="Approved payrolls ready for salary disbursement will appear here." />}
                paginationLinks={payrolls.links}
                paginationMeta={{ from: payrolls.from, to: payrolls.to, total: payrolls.total }}
            >
                {payrolls.data.map((p) => (
                    <tr key={p.id}>
                        <td className="px-4 py-3.5">
                            <p className="font-semibold text-slate-900 dark:text-white">{p.staff?.full_name}</p>
                            <p className="text-xs text-slate-500">{p.staff?.employee_id}</p>
                        </td>
                        <td className="px-4 py-3.5 tabular-nums">${Number(p.gross_salary).toFixed(2)}</td>
                        <td className="px-4 py-3.5 font-bold tabular-nums text-emerald-700 dark:text-emerald-400">${Number(p.net_salary).toFixed(2)}</td>
                        <td className="px-4 py-3.5"><StatusBadge status={p.status} /></td>
                        <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                                {p.status === 'approved' && (
                                    <Button size="sm" variant="emerald" icon={CreditCard} onClick={() => setPayTarget(p)}>Record Pay</Button>
                                )}
                                <Link href={`/accountant/payroll/${p.id}/slip`} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold">
                                    <Printer className="h-3.5 w-3.5" />
                                    <span>Slip</span>
                                </Link>
                            </div>
                        </td>
                    </tr>
                ))}
            </DataTable>

            {payTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-md rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Record Salary Payment</h3>
                            <button type="button" onClick={() => setPayTarget(null)}><X className="h-4 w-4 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); payForm.post(`/accountant/payroll/${payTarget.id}/pay`, { onSuccess: () => setPayTarget(null) }); }} className="mt-4 space-y-4">
                            <FormField label="Payment Date" required>
                                <input type="date" value={payForm.data.payment_date} onChange={(e) => payForm.setData('payment_date', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="Payment Method" required>
                                <select value={payForm.data.payment_method} onChange={(e) => payForm.setData('payment_method', e.target.value)} className="erp-input">
                                    <option value="bank_transfer">Bank Transfer</option>
                                    <option value="cash">Cash</option>
                                    <option value="upi">UPI</option>
                                    <option value="cheque">Cheque</option>
                                    <option value="other">Other</option>
                                </select>
                            </FormField>
                            <FormField label="Transaction Reference">
                                <input type="text" value={payForm.data.transaction_reference} onChange={(e) => payForm.setData('transaction_reference', e.target.value)} className="erp-input" />
                            </FormField>
                            <div className="flex justify-end gap-2">
                                <Button variant="secondary" onClick={() => setPayTarget(null)}>Cancel</Button>
                                <Button type="submit" variant="emerald" loading={payForm.processing}>Confirm Payment</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AccountantLayout>
    );
}
