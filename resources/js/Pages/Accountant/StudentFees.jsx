import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { BadgePercent, CreditCard, Plus, Printer, Search, Wallet, X } from 'lucide-react';
import AccountantLayout from '../../Layouts/AccountantLayout';
import Button from '../../Components/UI/Button';
import DataTable from '../../Components/UI/DataTable';
import EmptyState from '../../Components/UI/EmptyState';
import FormField from '../../Components/UI/FormField';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function StudentFees({ studentFees, structures, students, classes, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [assignOpen, setAssignOpen] = useState(false);
    const [collectFee, setCollectFee] = useState(null);
    const [discountFee, setDiscountFee] = useState(null);

    const assignForm = useForm({
        fee_structure_id: structures[0]?.id || '',
        student_ids: [],
        due_date: '',
        remarks: '',
    });

    const collectForm = useForm({
        student_fee_id: '',
        amount: '',
        payment_date: new Date().toISOString().slice(0, 10),
        payment_method: 'cash',
        reference_no: '',
        remarks: '',
    });

    const discountForm = useForm({
        student_fee_id: '',
        title: '',
        discount_type: 'fixed',
        value: '',
        reason: '',
    });

    const applyFilters = (nextSearch = search, nextStatus = statusFilter) => {
        router.get('/accountant/student-fees', {
            search: nextSearch || undefined,
            status: nextStatus || undefined,
        }, { preserveState: true, replace: true });
    };

    const toggleStudent = (id) => {
        const exists = assignForm.data.student_ids.includes(id);
        assignForm.setData(
            'student_ids',
            exists ? assignForm.data.student_ids.filter((x) => x !== id) : [...assignForm.data.student_ids, id],
        );
    };

    const openCollect = (fee) => {
        setCollectFee(fee);
        collectForm.setData({
            student_fee_id: fee.id,
            amount: fee.balance_amount,
            payment_date: new Date().toISOString().slice(0, 10),
            payment_method: 'cash',
            reference_no: '',
            remarks: '',
        });
    };

    const openDiscount = (fee) => {
        setDiscountFee(fee);
        discountForm.setData({
            student_fee_id: fee.id,
            title: '',
            discount_type: 'fixed',
            value: '',
            reason: '',
        });
    };

    return (
        <AccountantLayout
            title="Student Fees & Collection"
            subtitle="Assign fees to students, apply discounts, collect payments, and print receipts"
            actions={
                <Button variant="emerald" icon={Plus} onClick={() => setAssignOpen(true)}>
                    Assign Fee
                </Button>
            }
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); applyFilters(e.target.value, statusFilter); }}
                        placeholder="Search student or fee title..."
                        className="erp-input pl-10"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value); applyFilters(search, e.target.value); }}
                    className="erp-input w-full sm:w-44"
                >
                    <option value="">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="partial">Partial</option>
                    <option value="paid">Paid</option>
                </select>
            </div>

            <DataTable
                columns={[
                    { key: 'student', label: 'Student' },
                    { key: 'title', label: 'Fee Title' },
                    { key: 'total', label: 'Total / Disc' },
                    { key: 'paid', label: 'Paid' },
                    { key: 'balance', label: 'Balance' },
                    { key: 'status', label: 'Status' },
                    { key: 'actions', label: 'Actions', className: 'text-right' },
                ]}
                isEmpty={studentFees.data.length === 0}
                emptyState={
                    <EmptyState
                        icon={Wallet}
                        accent="emerald"
                        title="No student fee records found"
                        description="Assign a fee structure to students to begin collecting payments."
                        action={<Button variant="emerald" icon={Plus} onClick={() => setAssignOpen(true)}>Assign Fee</Button>}
                    />
                }
                paginationLinks={studentFees.links}
                paginationMeta={{ from: studentFees.from, to: studentFees.to, total: studentFees.total }}
            >
                {studentFees.data.map((fee) => (
                    <tr key={fee.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-4 py-3.5">
                            <p className="font-semibold text-slate-900 dark:text-white">{fee.student?.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{fee.student?.admission_no}</p>
                        </td>
                        <td className="px-4 py-3.5">
                            <p className="font-medium text-slate-900 dark:text-white">{fee.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{fee.fee_category?.name} · {fee.academic_year?.name}</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs tabular-nums">
                            <div className="font-semibold text-slate-900 dark:text-white">${Number(fee.total_amount).toFixed(2)}</div>
                            {Number(fee.discount_amount) > 0 && <div className="text-emerald-700 dark:text-emerald-400">- ${Number(fee.discount_amount).toFixed(2)} disc</div>}
                        </td>
                        <td className="px-4 py-3.5 text-emerald-700 dark:text-emerald-400 font-semibold tabular-nums">${Number(fee.paid_amount).toFixed(2)}</td>
                        <td className="px-4 py-3.5 text-rose-700 dark:text-rose-400 font-bold tabular-nums">${Number(fee.balance_amount).toFixed(2)}</td>
                        <td className="px-4 py-3.5"><StatusBadge status={fee.status} /></td>
                        <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                                {fee.status !== 'paid' && (
                                    <>
                                        <Button variant="emerald" size="sm" icon={CreditCard} onClick={() => openCollect(fee)}>
                                            Collect
                                        </Button>
                                        <button
                                            type="button"
                                            onClick={() => openDiscount(fee)}
                                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                                            title="Apply Discount"
                                        >
                                            <BadgePercent className="h-3.5 w-3.5" />
                                        </button>
                                    </>
                                )}
                                {fee.payments?.[0] && (
                                    <Link
                                        href={`/accountant/payments/${fee.payments[0].id}/receipt`}
                                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                                        title="Latest Receipt"
                                    >
                                        <Printer className="h-3.5 w-3.5" />
                                    </Link>
                                )}
                            </div>
                        </td>
                    </tr>
                ))}
            </DataTable>

            {assignOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setAssignOpen(false)} />
                    <div className="relative z-10 w-full max-w-lg rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Assign Fee Structure to Students</h3>
                            <button type="button" onClick={() => setAssignOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-4 w-4" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); assignForm.post('/accountant/student-fees/assign', { onSuccess: () => { assignForm.reset(); setAssignOpen(false); } }); }} className="mt-5 space-y-4">
                            <FormField label="Fee Structure" required>
                                <select value={assignForm.data.fee_structure_id} onChange={(e) => assignForm.setData('fee_structure_id', e.target.value)} className="erp-input">
                                    {structures.map((st) => (
                                        <option key={st.id} value={st.id}>{st.name} — ${Number(st.amount).toFixed(2)} ({st.school_class?.name})</option>
                                    ))}
                                </select>
                            </FormField>
                            <FormField label="Select Students" required error={assignForm.errors.student_ids}>
                                <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-800">
                                    {students.map((s) => (
                                        <label key={s.id} className="flex items-center gap-2.5 px-3 py-2 text-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                            <input type="checkbox" checked={assignForm.data.student_ids.includes(s.id)} onChange={() => toggleStudent(s.id)} className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-emerald-600" />
                                            <span className="font-medium text-slate-800 dark:text-slate-200">{s.name}</span>
                                            <span className="text-xs text-slate-400">({s.admission_no})</span>
                                        </label>
                                    ))}
                                </div>
                            </FormField>
                            <div className="flex justify-end gap-2.5 pt-2">
                                <Button variant="secondary" onClick={() => setAssignOpen(false)}>Cancel</Button>
                                <Button type="submit" variant="emerald" loading={assignForm.processing}>Assign Fee</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {collectFee && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setCollectFee(null)} />
                    <div className="relative z-10 w-full max-w-md rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Collect Fee Payment</h3>
                            <button type="button" onClick={() => setCollectFee(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-4 w-4" /></button>
                        </div>
                        <p className="mt-3 text-xs text-slate-600 dark:text-slate-300">
                            {collectFee.student?.name} · {collectFee.title} · Balance: <span className="font-bold text-rose-700 dark:text-rose-400">${Number(collectFee.balance_amount).toFixed(2)}</span>
                        </p>
                        <form onSubmit={(e) => { e.preventDefault(); collectForm.post('/accountant/student-fees/collect', { onSuccess: () => setCollectFee(null) }); }} className="mt-4 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <FormField label="Amount" required error={collectForm.errors.amount}>
                                    <input type="number" step="0.01" value={collectForm.data.amount} onChange={(e) => collectForm.setData('amount', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Payment Date" required>
                                    <input type="date" value={collectForm.data.payment_date} onChange={(e) => collectForm.setData('payment_date', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <FormField label="Method" required>
                                    <select value={collectForm.data.payment_method} onChange={(e) => collectForm.setData('payment_method', e.target.value)} className="erp-input">
                                        <option value="cash">Cash</option>
                                        <option value="card">Card</option>
                                        <option value="bank_transfer">Bank Transfer</option>
                                        <option value="upi">UPI</option>
                                        <option value="cheque">Cheque</option>
                                    </select>
                                </FormField>
                                <FormField label="Reference No">
                                    <input type="text" value={collectForm.data.reference_no} onChange={(e) => collectForm.setData('reference_no', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>
                            <div className="flex justify-end gap-2.5 pt-2">
                                <Button variant="secondary" onClick={() => setCollectFee(null)}>Cancel</Button>
                                <Button type="submit" variant="emerald" loading={collectForm.processing}>Record Payment</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {discountFee && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setDiscountFee(null)} />
                    <div className="relative z-10 w-full max-w-md rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Apply Discount / Concession</h3>
                            <button type="button" onClick={() => setDiscountFee(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-4 w-4" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); discountForm.post('/accountant/student-fees/discount', { onSuccess: () => setDiscountFee(null) }); }} className="mt-4 space-y-4">
                            <FormField label="Discount Title" required>
                                <input type="text" value={discountForm.data.title} onChange={(e) => discountForm.setData('title', e.target.value)} placeholder="e.g. Merit Scholarship" className="erp-input" />
                            </FormField>
                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Type" required>
                                    <select value={discountForm.data.discount_type} onChange={(e) => discountForm.setData('discount_type', e.target.value)} className="erp-input">
                                        <option value="fixed">Fixed Amount</option>
                                        <option value="percentage">Percentage (%)</option>
                                    </select>
                                </FormField>
                                <FormField label="Value" required error={discountForm.errors.value}>
                                    <input type="number" step="0.01" placeholder="Value" value={discountForm.data.value} onChange={(e) => discountForm.setData('value', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>
                            <div className="flex justify-end gap-2.5 pt-2">
                                <Button variant="secondary" onClick={() => setDiscountFee(null)}>Cancel</Button>
                                <Button type="submit" variant="emerald" loading={discountForm.processing}>Apply Discount</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AccountantLayout>
    );
}
