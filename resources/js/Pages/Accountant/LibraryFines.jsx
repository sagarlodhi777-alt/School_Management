import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { CreditCard, X } from 'lucide-react';
import AccountantLayout from '../../Layouts/AccountantLayout';
import Button from '../../Components/UI/Button';
import DataTable from '../../Components/UI/DataTable';
import EmptyState from '../../Components/UI/EmptyState';
import FormField from '../../Components/UI/FormField';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function AccountantLibraryFines({ fines }) {
    const [payTarget, setPayTarget] = useState(null);
    const payForm = useForm({
        amount: '',
        payment_date: new Date().toISOString().slice(0, 10),
        payment_method: 'cash',
        transaction_reference: '',
    });

    return (
        <AccountantLayout title="Library Fines" subtitle="View overdue & damaged book fines and record fine payments">
            <DataTable
                columns={[
                    { key: 'member', label: 'Member' },
                    { key: 'book', label: 'Book / Type' },
                    { key: 'amount', label: 'Fine' },
                    { key: 'outstanding', label: 'Outstanding' },
                    { key: 'status', label: 'Status' },
                    { key: 'action', label: 'Action', className: 'text-right' },
                ]}
                isEmpty={fines.data.length === 0}
                emptyState={<EmptyState icon={CreditCard} accent="emerald" title="No library fines" description="Library fines will appear here when assessed." />}
                paginationLinks={fines.links}
                paginationMeta={{ from: fines.from, to: fines.to, total: fines.total }}
            >
                {fines.data.map((f) => (
                    <tr key={f.id}>
                        <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                            {f.membership?.student?.name || f.membership?.staff?.full_name || 'Member'}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                            <div>{f.issue?.book?.title || 'Library Charge'}</div>
                            <div className="capitalize text-slate-400">{f.fine_type.replace('_', ' ')}</div>
                        </td>
                        <td className="px-4 py-3.5 tabular-nums">${Number(f.fine_amount).toFixed(2)}</td>
                        <td className="px-4 py-3.5 font-bold tabular-nums text-rose-600 dark:text-rose-400">${Number(f.outstanding_amount).toFixed(2)}</td>
                        <td className="px-4 py-3.5"><StatusBadge status={f.status} /></td>
                        <td className="px-4 py-3.5 text-right">
                            {f.outstanding_amount > 0 && (
                                <Button
                                    size="sm"
                                    variant="emerald"
                                    onClick={() => {
                                        setPayTarget(f);
                                        payForm.setData('amount', f.outstanding_amount);
                                    }}
                                >
                                    Collect Fine
                                </Button>
                            )}
                        </td>
                    </tr>
                ))}
            </DataTable>

            {payTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-md rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Record Library Fine Payment</h3>
                            <button type="button" onClick={() => setPayTarget(null)}><X className="h-4 w-4 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); payForm.post(`/accountant/library-fines/${payTarget.id}/pay`, { onSuccess: () => setPayTarget(null) }); }} className="mt-4 space-y-4">
                            <FormField label="Amount" required error={payForm.errors.amount}>
                                <input type="number" step="0.01" value={payForm.data.amount} onChange={(e) => payForm.setData('amount', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="Payment Method" required>
                                <select value={payForm.data.payment_method} onChange={(e) => payForm.setData('payment_method', e.target.value)} className="erp-input">
                                    <option value="cash">Cash</option>
                                    <option value="upi">UPI</option>
                                    <option value="card">Card</option>
                                    <option value="bank_transfer">Bank Transfer</option>
                                </select>
                            </FormField>
                            <div className="flex justify-end gap-2">
                                <Button variant="secondary" onClick={() => setPayTarget(null)}>Cancel</Button>
                                <Button type="submit" variant="emerald" loading={payForm.processing}>Record Payment</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AccountantLayout>
    );
}
