import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { BadgePercent, CreditCard, Plus, Printer, Search, X } from 'lucide-react';
import AccountantLayout from '../../Layouts/AccountantLayout';
import Pagination from '../../Components/UI/Pagination';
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
                <button type="button" onClick={() => setAssignOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-[#042f2e] px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-900">
                    <Plus className="h-4 w-4" />
                    <span>Assign Fee</span>
                </button>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-wrap items-center gap-3">
                    <div className="relative flex-1 min-w-[220px]">
                        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => { setSearch(e.target.value); applyFilters(e.target.value, statusFilter); }}
                            placeholder="Search student or fee title..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm"
                        />
                    </div>
                    <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); applyFilters(search, e.target.value); }} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                        <option value="">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="partial">Partial</option>
                        <option value="paid">Paid</option>
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3.5">Student</th>
                                <th className="px-5 py-3.5">Fee Title</th>
                                <th className="px-5 py-3.5">Total / Disc</th>
                                <th className="px-5 py-3.5">Paid</th>
                                <th className="px-5 py-3.5">Balance</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {studentFees.data.length === 0 ? (
                                <tr><td colSpan={7} className="px-5 py-12 text-center text-slate-500">No student fee records found.</td></tr>
                            ) : (
                                studentFees.data.map((fee) => (
                                    <tr key={fee.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-3.5">
                                            <p className="font-semibold text-slate-900">{fee.student?.name}</p>
                                            <p className="text-xs text-slate-500">{fee.student?.admission_no}</p>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <p className="font-medium text-slate-900">{fee.title}</p>
                                            <p className="text-xs text-slate-500">{fee.fee_category?.name} · {fee.academic_year?.name}</p>
                                        </td>
                                        <td className="px-5 py-3.5 text-xs">
                                            <div className="font-semibold text-slate-900">${Number(fee.total_amount).toFixed(2)}</div>
                                            {Number(fee.discount_amount) > 0 && <div className="text-teal-700">- ${Number(fee.discount_amount).toFixed(2)} disc</div>}
                                        </td>
                                        <td className="px-5 py-3.5 text-emerald-700 font-semibold">${Number(fee.paid_amount).toFixed(2)}</td>
                                        <td className="px-5 py-3.5 text-rose-700 font-bold">${Number(fee.balance_amount).toFixed(2)}</td>
                                        <td className="px-5 py-3.5"><StatusBadge status={fee.status} /></td>
                                        <td className="px-5 py-3.5 text-right">
                                            <div className="inline-flex items-center gap-1.5">
                                                {fee.status !== 'paid' && (
                                                    <>
                                                        <button type="button" onClick={() => openCollect(fee)} className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-600">
                                                            <CreditCard className="h-3.5 w-3.5" />
                                                            <span>Collect</span>
                                                        </button>
                                                        <button type="button" onClick={() => openDiscount(fee)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100" title="Apply Discount">
                                                            <BadgePercent className="h-3.5 w-3.5" />
                                                        </button>
                                                    </>
                                                )}
                                                {fee.payments?.[0] && (
                                                    <Link href={`/accountant/payments/${fee.payments[0].id}/receipt`} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100" title="Latest Receipt">
                                                        <Printer className="h-3.5 w-3.5" />
                                                    </Link>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <Pagination links={studentFees.links} meta={studentFees} />
            </div>

            {assignOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setAssignOpen(false)} />
                    <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                            <h3 className="text-base font-bold text-slate-900">Assign Fee Structure to Students</h3>
                            <button type="button" onClick={() => setAssignOpen(false)}><X className="h-5 w-5 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); assignForm.post('/accountant/student-fees/assign', { onSuccess: () => { assignForm.reset(); setAssignOpen(false); } }); }} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Fee Structure</label>
                                <select value={assignForm.data.fee_structure_id} onChange={(e) => assignForm.setData('fee_structure_id', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    {structures.map((st) => (
                                        <option key={st.id} value={st.id}>{st.name} — ${Number(st.amount).toFixed(2)} ({st.school_class?.name})</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Select Students</label>
                                <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
                                    {students.map((s) => (
                                        <label key={s.id} className="flex items-center gap-2.5 px-3 py-2 text-sm cursor-pointer hover:bg-slate-50">
                                            <input type="checkbox" checked={assignForm.data.student_ids.includes(s.id)} onChange={() => toggleStudent(s.id)} className="h-4 w-4 rounded border-slate-300 text-teal-600" />
                                            <span className="font-medium text-slate-800">{s.name}</span>
                                            <span className="text-xs text-slate-400">({s.admission_no})</span>
                                        </label>
                                    ))}
                                </div>
                                {assignForm.errors.student_ids && <p className="mt-1 text-xs text-rose-600">{assignForm.errors.student_ids}</p>}
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setAssignOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
                                <button type="submit" disabled={assignForm.processing} className="rounded-xl bg-[#042f2e] px-4 py-2 text-xs font-semibold text-white">Assign Fee</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {collectFee && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setCollectFee(null)} />
                    <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                            <h3 className="text-base font-bold text-slate-900">Collect Fee Payment</h3>
                            <button type="button" onClick={() => setCollectFee(null)}><X className="h-5 w-5 text-slate-400" /></button>
                        </div>
                        <p className="mt-3 text-xs text-slate-600">
                            {collectFee.student?.name} · {collectFee.title} · Balance: <span className="font-bold text-rose-700">${Number(collectFee.balance_amount).toFixed(2)}</span>
                        </p>
                        <form onSubmit={(e) => { e.preventDefault(); collectForm.post('/accountant/student-fees/collect', { onSuccess: () => setCollectFee(null) }); }} className="mt-4 space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Amount</label>
                                    <input type="number" step="0.01" value={collectForm.data.amount} onChange={(e) => collectForm.setData('amount', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                    {collectForm.errors.amount && <p className="mt-1 text-xs text-rose-600">{collectForm.errors.amount}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Date</label>
                                    <input type="date" value={collectForm.data.payment_date} onChange={(e) => collectForm.setData('payment_date', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Method</label>
                                    <select value={collectForm.data.payment_method} onChange={(e) => collectForm.setData('payment_method', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                        <option value="cash">Cash</option>
                                        <option value="card">Card</option>
                                        <option value="bank_transfer">Bank Transfer</option>
                                        <option value="upi">UPI</option>
                                        <option value="cheque">Cheque</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Reference No</label>
                                    <input type="text" value={collectForm.data.reference_no} onChange={(e) => collectForm.setData('reference_no', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setCollectFee(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
                                <button type="submit" disabled={collectForm.processing} className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white">Record Payment</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {discountFee && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setDiscountFee(null)} />
                    <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                            <h3 className="text-base font-bold text-slate-900">Apply Discount / Concession</h3>
                            <button type="button" onClick={() => setDiscountFee(null)}><X className="h-5 w-5 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); discountForm.post('/accountant/student-fees/discount', { onSuccess: () => setDiscountFee(null) }); }} className="mt-4 space-y-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Discount Title</label>
                                <input type="text" value={discountForm.data.title} onChange={(e) => discountForm.setData('title', e.target.value)} placeholder="e.g. Merit Scholarship" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <select value={discountForm.data.discount_type} onChange={(e) => discountForm.setData('discount_type', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    <option value="fixed">Fixed Amount</option>
                                    <option value="percentage">Percentage (%)</option>
                                </select>
                                <input type="number" step="0.01" placeholder="Value" value={discountForm.data.value} onChange={(e) => discountForm.setData('value', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            {discountForm.errors.value && <p className="text-xs text-rose-600">{discountForm.errors.value}</p>}
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setDiscountFee(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
                                <button type="submit" disabled={discountForm.processing} className="rounded-xl bg-[#042f2e] px-4 py-2 text-xs font-semibold text-white">Apply Discount</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AccountantLayout>
    );
}

