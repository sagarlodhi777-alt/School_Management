import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { BookOpenCheck, CheckCircle2, CreditCard, Plus, RotateCcw, Search, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import Card, { CardHeader } from '../../../Components/UI/Card';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function LibraryCirculation({ issues, memberships = [], availableCopies = [], fines = [], reservations = [], filters }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [issueOpen, setIssueOpen] = useState(false);
    const [returnTarget, setReturnTarget] = useState(null);
    const [payTarget, setPayTarget] = useState(null);

    const issueForm = useForm({
        membership_id: memberships[0]?.id || '',
        copy_id: availableCopies[0]?.id || '',
        barcode: '',
        issue_date: new Date().toISOString().slice(0, 10),
        remarks: '',
    });

    const returnForm = useForm({
        return_date: new Date().toISOString().slice(0, 10),
        condition: 'good',
        remarks: '',
    });

    const payForm = useForm({
        amount: '',
        payment_date: new Date().toISOString().slice(0, 10),
        payment_method: 'cash',
        transaction_reference: '',
    });

    return (
        <AdminLayout
            title="Circulation, Returns & Fines"
            subtitle="Issue books (or scan barcode), process returns with overdue fine calculation, and manage reservations"
            actions={<Button icon={Plus} onClick={() => setIssueOpen(true)}>Issue Book</Button>}
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs">
                <div className="relative max-w-sm">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            router.get('/admin/library/circulation', { search: e.target.value || undefined }, { preserveState: true, replace: true });
                        }}
                        placeholder="Search by issue #, accession #, or barcode..."
                        className="erp-input pl-10"
                    />
                </div>
            </div>

            <DataTable
                columns={[
                    { key: 'issue', label: 'Issue #' },
                    { key: 'book', label: 'Book & Copy' },
                    { key: 'member', label: 'Member' },
                    { key: 'dates', label: 'Issue / Due' },
                    { key: 'status', label: 'Status' },
                    { key: 'actions', label: 'Return', className: 'text-right' },
                ]}
                isEmpty={issues.data.length === 0}
                emptyState={<EmptyState icon={BookOpenCheck} title="No issue records" description="Issue a book copy to an active library member." action={<Button icon={Plus} onClick={() => setIssueOpen(true)}>Issue Book</Button>} />}
                paginationLinks={issues.links}
                paginationMeta={{ from: issues.from, to: issues.to, total: issues.total }}
            >
                {issues.data.map((iss) => (
                    <tr key={iss.id}>
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-900 dark:text-white">{iss.issue_number}</td>
                        <td className="px-4 py-3.5">
                            <p className="font-semibold text-slate-900 dark:text-white">{iss.book?.title}</p>
                            <p className="text-xs font-mono text-slate-500">{iss.copy?.accession_number} · {iss.copy?.barcode}</p>
                        </td>
                        <td className="px-4 py-3.5 text-sm text-slate-700 dark:text-slate-300">
                            {iss.membership?.student?.name || iss.membership?.staff?.full_name || iss.membership?.teacher?.name}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                            <div>Iss: {iss.issue_date}</div>
                            <div>Due: {iss.due_date}</div>
                        </td>
                        <td className="px-4 py-3.5"><StatusBadge status={iss.status} /></td>
                        <td className="px-4 py-3.5 text-right">
                            {['issued', 'overdue'].includes(iss.status) && (
                                <Button size="sm" variant="emerald" icon={RotateCcw} onClick={() => setReturnTarget(iss)}>
                                    Return
                                </Button>
                            )}
                        </td>
                    </tr>
                ))}
            </DataTable>

            <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader icon={CreditCard} title="Library Fines" subtitle="Late return, lost, and damaged book fines" />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {fines.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 text-center">No library fines recorded.</p>
                        ) : (
                            fines.map((f) => (
                                <div key={f.id} className="px-5 py-3.5 flex items-center justify-between gap-3 text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">
                                            {f.membership?.student?.name || f.membership?.staff?.full_name} — ${Number(f.outstanding_amount).toFixed(2)} due
                                        </p>
                                        <p className="text-xs text-slate-500 capitalize">{f.fine_type.replace('_', ' ')} · Total: ${Number(f.fine_amount).toFixed(2)}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <StatusBadge status={f.status} />
                                        {f.outstanding_amount > 0 && (
                                            <Button
                                                size="sm"
                                                variant="emerald"
                                                onClick={() => {
                                                    setPayTarget(f);
                                                    payForm.setData('amount', f.outstanding_amount);
                                                }}
                                            >
                                                Pay
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </Card>

                <Card>
                    <CardHeader icon={CheckCircle2} title="Book Reservations" subtitle="Active member reservation queue" />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {reservations.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 text-center">No reservations.</p>
                        ) : (
                            reservations.map((r) => (
                                <div key={r.id} className="px-5 py-3.5 flex items-center justify-between gap-3 text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">{r.book?.title}</p>
                                        <p className="text-xs text-slate-500">
                                            {r.membership?.student?.name || r.membership?.staff?.full_name} · Exp: {r.expiry_date}
                                        </p>
                                    </div>
                                    <StatusBadge status={r.status} />
                                </div>
                            ))
                        )}
                    </div>
                </Card>
            </div>

            {issueOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-md rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Issue Book</h3>
                            <button type="button" onClick={() => setIssueOpen(false)}><X className="h-4 w-4 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); issueForm.post('/admin/library/issues', { onSuccess: () => setIssueOpen(false) }); }} className="mt-4 space-y-4">
                            <FormField label="Library Member" required error={issueForm.errors.membership_id}>
                                <select value={issueForm.data.membership_id} onChange={(e) => issueForm.setData('membership_id', e.target.value)} className="erp-input">
                                    {memberships.map((m) => (
                                        <option key={m.id} value={m.id}>
                                            {m.membership_number} — {m.student?.name || m.staff?.full_name || m.teacher?.name}
                                        </option>
                                    ))}
                                </select>
                            </FormField>
                            <FormField label="Available Copy" error={issueForm.errors.copy_id}>
                                <select value={issueForm.data.copy_id} onChange={(e) => issueForm.setData('copy_id', e.target.value)} className="erp-input">
                                    <option value="">Use Barcode / Accession # below</option>
                                    {availableCopies.map((c) => (
                                        <option key={c.id} value={c.id}>{c.accession_number} — {c.book?.title}</option>
                                    ))}
                                </select>
                            </FormField>
                            <FormField label="Or Scan / Enter Barcode / Accession #">
                                <input type="text" value={issueForm.data.barcode} onChange={(e) => issueForm.setData('barcode', e.target.value)} placeholder="BC-..." className="erp-input" />
                            </FormField>
                            <div className="flex justify-end gap-2">
                                <Button variant="secondary" onClick={() => setIssueOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={issueForm.processing}>Confirm Issue</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {returnTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-md rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Return Book — {returnTarget.copy?.accession_number}</h3>
                            <button type="button" onClick={() => setReturnTarget(null)}><X className="h-4 w-4 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); returnForm.post(`/admin/library/issues/${returnTarget.id}/return`, { onSuccess: () => setReturnTarget(null) }); }} className="mt-4 space-y-4">
                            <FormField label="Return Date" required>
                                <input type="date" value={returnForm.data.return_date} onChange={(e) => returnForm.setData('return_date', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="Book Condition" required>
                                <select value={returnForm.data.condition} onChange={(e) => returnForm.setData('condition', e.target.value)} className="erp-input">
                                    <option value="good">Good</option>
                                    <option value="new">New</option>
                                    <option value="damaged">Damaged</option>
                                    <option value="under_repair">Under Repair</option>
                                    <option value="lost">Lost</option>
                                </select>
                            </FormField>
                            <FormField label="Remarks">
                                <textarea rows={2} value={returnForm.data.remarks} onChange={(e) => returnForm.setData('remarks', e.target.value)} className="erp-input" />
                            </FormField>
                            <div className="flex justify-end gap-2">
                                <Button variant="secondary" onClick={() => setReturnTarget(null)}>Cancel</Button>
                                <Button type="submit" variant="emerald" loading={returnForm.processing}>Process Return</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {payTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-md rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Record Fine Payment</h3>
                            <button type="button" onClick={() => setPayTarget(null)}><X className="h-4 w-4 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); payForm.post(`/admin/library/fines/${payTarget.id}/pay`, { onSuccess: () => setPayTarget(null) }); }} className="mt-4 space-y-4">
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
        </AdminLayout>
    );
}
