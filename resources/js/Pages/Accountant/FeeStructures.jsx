import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Edit2, Layers, Plus, Trash2, X } from 'lucide-react';
import AccountantLayout from '../../Layouts/AccountantLayout';
import ConfirmModal from '../../Components/UI/ConfirmModal';
import Pagination from '../../Components/UI/Pagination';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function FeeStructures({ structures, academicYears, classes, categories, filters }) {
    const [yearFilter, setYearFilter] = useState(filters.academic_year_id || '');
    const [classFilter, setClassFilter] = useState(filters.school_class_id || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteItem, setDeleteItem] = useState(null);

    const defaultYearId = academicYears.find((y) => y.is_current)?.id || academicYears[0]?.id || '';

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        academic_year_id: defaultYearId,
        school_class_id: classes[0]?.id || '',
        fee_category_id: categories[0]?.id || '',
        name: '',
        amount: '',
        frequency: 'one_time',
        due_date: '',
        status: 'active',
    });

    const applyFilters = (nextYear = yearFilter, nextClass = classFilter) => {
        router.get('/accountant/fee-structures', {
            academic_year_id: nextYear || undefined,
            school_class_id: nextClass || undefined,
        }, { preserveState: true, replace: true });
    };

    const openCreate = () => {
        setEditingItem(null);
        reset();
        setData({
            academic_year_id: defaultYearId,
            school_class_id: classes[0]?.id || '',
            fee_category_id: categories[0]?.id || '',
            name: '',
            amount: '',
            frequency: 'one_time',
            due_date: '',
            status: 'active',
        });
        clearErrors();
        setModalOpen(true);
    };

    const openEdit = (item) => {
        setEditingItem(item);
        clearErrors();
        setData({
            academic_year_id: item.academic_year_id,
            school_class_id: item.school_class_id,
            fee_category_id: item.fee_category_id,
            name: item.name,
            amount: item.amount,
            frequency: item.frequency,
            due_date: item.due_date || '',
            status: item.status,
        });
        setModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingItem) {
            put(`/accountant/fee-structures/${editingItem.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/accountant/fee-structures', { onSuccess: () => { reset(); setModalOpen(false); } });
        }
    };

    return (
        <AccountantLayout
            title="Fee Structures"
            subtitle="Configure class-wise and academic year-wise fee schedules"
            actions={
                <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 rounded-xl bg-[#042f2e] px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-900 transition">
                    <Plus className="h-4 w-4" />
                    <span>Add Fee Structure</span>
                </button>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-wrap items-center gap-3">
                    <select value={yearFilter} onChange={(e) => { setYearFilter(e.target.value); applyFilters(e.target.value, classFilter); }} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                        <option value="">All Academic Years</option>
                        {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                    </select>
                    <select value={classFilter} onChange={(e) => { setClassFilter(e.target.value); applyFilters(yearFilter, e.target.value); }} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                        <option value="">All Classes</option>
                        {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3.5">Fee Name</th>
                                <th className="px-5 py-3.5">Academic Year</th>
                                <th className="px-5 py-3.5">Class</th>
                                <th className="px-5 py-3.5">Category</th>
                                <th className="px-5 py-3.5">Amount</th>
                                <th className="px-5 py-3.5">Frequency</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {structures.data.length === 0 ? (
                                <tr><td colSpan={8} className="px-5 py-12 text-center text-slate-500"><Layers className="mx-auto h-8 w-8 text-slate-300 mb-2" />No fee structures found.</td></tr>
                            ) : (
                                structures.data.map((item) => (
                                    <tr key={item.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-3.5 font-semibold text-slate-900">{item.name}</td>
                                        <td className="px-5 py-3.5 text-slate-600">{item.academic_year?.name}</td>
                                        <td className="px-5 py-3.5 text-slate-600">{item.school_class?.name}</td>
                                        <td className="px-5 py-3.5 text-slate-600">{item.fee_category?.name}</td>
                                        <td className="px-5 py-3.5 font-semibold text-slate-900">${Number(item.amount).toFixed(2)}</td>
                                        <td className="px-5 py-3.5 capitalize text-slate-600">{item.frequency.replace('_', ' ')}</td>
                                        <td className="px-5 py-3.5"><StatusBadge status={item.status} /></td>
                                        <td className="px-5 py-3.5 text-right">
                                            <div className="inline-flex items-center gap-1.5">
                                                <button type="button" onClick={() => openEdit(item)} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"><Edit2 className="h-3.5 w-3.5" /></button>
                                                <button type="button" onClick={() => setDeleteItem(item)} className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <Pagination links={structures.links} meta={structures} />
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setModalOpen(false)} />
                    <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                            <h3 className="text-base font-bold text-slate-900">{editingItem ? 'Edit Fee Structure' : 'Add Fee Structure'}</h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                            <div className="grid grid-cols-3 gap-3">
                                <select value={data.academic_year_id} onChange={(e) => setData('academic_year_id', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                                </select>
                                <select value={data.school_class_id} onChange={(e) => setData('school_class_id', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                                <select value={data.fee_category_id} onChange={(e) => setData('fee_category_id', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Fee Title</label>
                                <input type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="e.g. Grade 10 Annual Tuition" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Amount</label>
                                    <input type="number" step="0.01" value={data.amount} onChange={(e) => setData('amount', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                    {errors.amount && <p className="mt-1 text-xs text-rose-600">{errors.amount}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Frequency</label>
                                    <select value={data.frequency} onChange={(e) => setData('frequency', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                        <option value="one_time">One Time</option>
                                        <option value="monthly">Monthly</option>
                                        <option value="quarterly">Quarterly</option>
                                        <option value="annual">Annual</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
                                    <input type="date" value={data.due_date} onChange={(e) => setData('due_date', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
                                <button type="submit" disabled={processing} className="rounded-xl bg-[#042f2e] px-4 py-2 text-xs font-semibold text-white hover:bg-teal-900">Save Structure</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteItem)}
                title="Delete Fee Structure"
                message={`Delete "${deleteItem?.name}"?`}
                onConfirm={() => router.delete(`/accountant/fee-structures/${deleteItem.id}`, { onFinish: () => setDeleteItem(null) })}
                onClose={() => setDeleteItem(null)}
            />
        </AccountantLayout>
    );
}

