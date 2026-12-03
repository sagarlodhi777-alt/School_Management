import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Edit2, Layers, Plus, Trash2, X } from 'lucide-react';
import AccountantLayout from '../../Layouts/AccountantLayout';
import Button from '../../Components/UI/Button';
import ConfirmModal from '../../Components/UI/ConfirmModal';
import DataTable from '../../Components/UI/DataTable';
import EmptyState from '../../Components/UI/EmptyState';
import FormField from '../../Components/UI/FormField';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function FeeStructures({ structures, academicYears, classes, categories, filters }) {
    const [yearFilter, setYearFilter] = useState(filters.academic_year_id || '');
    const [classFilter, setClassFilter] = useState(filters.school_class_id || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteItem, setDeleteItem] = useState(null);
    const [deleting, setDeleting] = useState(false);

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

    const handleDelete = () => {
        if (!deleteItem) return;
        setDeleting(true);
        router.delete(`/accountant/fee-structures/${deleteItem.id}`, {
            onFinish: () => {
                setDeleting(false);
                setDeleteItem(null);
            },
        });
    };

    return (
        <AccountantLayout
            title="Fee Structures"
            subtitle="Configure class-wise and academic year-wise fee schedules"
            actions={
                <Button variant="emerald" icon={Plus} onClick={openCreate}>
                    Add Fee Structure
                </Button>
            }
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-3">
                <select
                    value={yearFilter}
                    onChange={(e) => { setYearFilter(e.target.value); applyFilters(e.target.value, classFilter); }}
                    className="erp-input w-full sm:w-52"
                >
                    <option value="">All Academic Years</option>
                    {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                </select>
                <select
                    value={classFilter}
                    onChange={(e) => { setClassFilter(e.target.value); applyFilters(yearFilter, e.target.value); }}
                    className="erp-input w-full sm:w-48"
                >
                    <option value="">All Classes</option>
                    {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>

            <DataTable
                columns={[
                    { key: 'name', label: 'Fee Name' },
                    { key: 'year', label: 'Academic Year' },
                    { key: 'class', label: 'Class' },
                    { key: 'category', label: 'Category' },
                    { key: 'amount', label: 'Amount' },
                    { key: 'frequency', label: 'Frequency' },
                    { key: 'status', label: 'Status' },
                    { key: 'actions', label: 'Actions', className: 'text-right' },
                ]}
                isEmpty={structures.data.length === 0}
                emptyState={
                    <EmptyState
                        icon={Layers}
                        accent="emerald"
                        title="No fee structures found"
                        description="Create class-wise fee schedules to assign them to students."
                        action={<Button variant="emerald" icon={Plus} onClick={openCreate}>Add Fee Structure</Button>}
                    />
                }
                paginationLinks={structures.links}
                paginationMeta={{ from: structures.from, to: structures.to, total: structures.total }}
            >
                {structures.data.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">{item.name}</td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{item.academic_year?.name}</td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{item.school_class?.name}</td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{item.fee_category?.name}</td>
                        <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white tabular-nums">${Number(item.amount).toFixed(2)}</td>
                        <td className="px-4 py-3.5 capitalize text-slate-600 dark:text-slate-300">{item.frequency.replace('_', ' ')}</td>
                        <td className="px-4 py-3.5"><StatusBadge status={item.status} /></td>
                        <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => openEdit(item)}
                                    className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                                    title="Edit structure"
                                >
                                    <Edit2 className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setDeleteItem(item)}
                                    className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-400 transition-colors"
                                    title="Delete structure"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </td>
                    </tr>
                ))}
            </DataTable>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setModalOpen(false)} />
                    <div className="relative z-10 w-full max-w-lg rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{editingItem ? 'Edit Fee Structure' : 'Add Fee Structure'}</h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-4 w-4" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <FormField label="Academic Year" required>
                                    <select value={data.academic_year_id} onChange={(e) => setData('academic_year_id', e.target.value)} className="erp-input">
                                        {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                                    </select>
                                </FormField>
                                <FormField label="Class" required>
                                    <select value={data.school_class_id} onChange={(e) => setData('school_class_id', e.target.value)} className="erp-input">
                                        {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </FormField>
                                <FormField label="Category" required>
                                    <select value={data.fee_category_id} onChange={(e) => setData('fee_category_id', e.target.value)} className="erp-input">
                                        {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                                    </select>
                                </FormField>
                            </div>
                            <FormField label="Fee Title" required error={errors.name}>
                                <input type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="e.g. Grade 10 Annual Tuition" className="erp-input" />
                            </FormField>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <FormField label="Amount" required error={errors.amount}>
                                    <input type="number" step="0.01" value={data.amount} onChange={(e) => setData('amount', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Frequency" required>
                                    <select value={data.frequency} onChange={(e) => setData('frequency', e.target.value)} className="erp-input">
                                        <option value="one_time">One Time</option>
                                        <option value="monthly">Monthly</option>
                                        <option value="quarterly">Quarterly</option>
                                        <option value="annual">Annual</option>
                                    </select>
                                </FormField>
                                <FormField label="Due Date">
                                    <input type="date" value={data.due_date} onChange={(e) => setData('due_date', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>
                            <div className="flex justify-end gap-2.5 pt-2">
                                <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
                                <Button type="submit" variant="emerald" loading={processing}>Save Structure</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteItem)}
                title="Delete Fee Structure"
                message={`Delete "${deleteItem?.name}"?`}
                confirmLabel="Delete"
                processing={deleting}
                onConfirm={handleDelete}
                onCancel={() => setDeleteItem(null)}
            />
        </AccountantLayout>
    );
}
