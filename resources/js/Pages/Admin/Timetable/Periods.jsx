import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Clock, Coffee, Edit2, Plus, Trash2, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import ConfirmModal from '../../../Components/UI/ConfirmModal';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function Periods({ periods = [], classes = [], filters = {} }) {
    const [classFilter, setClassFilter] = useState(filters.school_class_id || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteItem, setDeleteItem] = useState(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        school_class_id: '',
        name: '',
        start_time: '09:00',
        end_time: '09:45',
        is_break: false,
        sort_order: (periods.length || 0) + 1,
        status: 'active',
    });

    const handleFilterChange = (nextClass) => {
        setClassFilter(nextClass);
        router.get(
            '/admin/timetables/periods',
            nextClass ? { school_class_id: nextClass } : {},
            { preserveState: true, replace: true }
        );
    };

    const openCreate = () => {
        setEditingItem(null);
        reset();
        setData({
            school_class_id: classFilter && classFilter !== 'global' ? classFilter : '',
            name: '',
            start_time: '09:00',
            end_time: '09:45',
            is_break: false,
            sort_order: periods.length + 1,
            status: 'active',
        });
        clearErrors();
        setModalOpen(true);
    };

    const openEdit = (item) => {
        setEditingItem(item);
        clearErrors();
        setData({
            school_class_id: item.school_class_id ? String(item.school_class_id) : '',
            name: item.name,
            start_time: item.start_time.slice(0, 5),
            end_time: item.end_time.slice(0, 5),
            is_break: Boolean(item.is_break),
            sort_order: item.sort_order,
            status: item.status,
        });
        setModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingItem) {
            put(`/admin/timetables/periods/${editingItem.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/admin/timetables/periods', { onSuccess: () => { reset(); setModalOpen(false); } });
        }
    };

    return (
        <AdminLayout
            title="Periods & Breaks"
            subtitle="Configure class-wise or global bell schedules, lecture periods, and recess breaks"
            actions={
                <Button icon={Plus} onClick={openCreate}>
                    Add Period
                </Button>
            }
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <label htmlFor="class-filter" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Filter by Class:
                    </label>
                    <select
                        id="class-filter"
                        value={classFilter}
                        onChange={(e) => handleFilterChange(e.target.value)}
                        className="erp-input w-56"
                    >
                        <option value="">All Classes &amp; Global</option>
                        <option value="global">Global (Shared Default)</option>
                        {classes.map((c) => (
                            <option key={c.id} value={String(c.id)}>
                                {c.name}
                            </option>
                        ))}
                    </select>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                    Each class can have its own custom periods and timings, or inherit Global periods.
                </p>
            </div>

            <DataTable
                columns={[
                    { key: 'order', label: 'Order' },
                    { key: 'class', label: 'Class' },
                    { key: 'name', label: 'Period Name' },
                    { key: 'time', label: 'Time' },
                    { key: 'type', label: 'Type' },
                    { key: 'status', label: 'Status' },
                    { key: 'actions', label: 'Actions', className: 'text-right' },
                ]}
                isEmpty={periods.length === 0}
                emptyState={
                    <EmptyState
                        icon={Clock}
                        title="No periods added yet."
                        description="Add class-specific or global lecture periods and recess breaks to build class timetables."
                    />
                }
            >
                {periods.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-5 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-400">#{p.sort_order}</td>
                        <td className="px-5 py-3.5">
                            <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                    p.school_class
                                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                }`}
                            >
                                {p.school_class?.name || 'Global (All)'}
                            </span>
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                            {p.is_break && <Coffee className="h-4 w-4 text-amber-600 dark:text-amber-400" />}
                            <span>{p.name}</span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{p.start_time.slice(0, 5)} – {p.end_time.slice(0, 5)}</td>
                        <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">{p.is_break ? 'Break' : 'Lecture'}</td>
                        <td className="px-5 py-3.5"><StatusBadge status={p.status} /></td>
                        <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => openEdit(p)}
                                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                    <Edit2 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setDeleteItem(p)}
                                    className="rounded-lg border border-rose-200 dark:border-rose-500/30 p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 cursor-pointer"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </td>
                    </tr>
                ))}
            </DataTable>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-erp-fade-in">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setModalOpen(false)} />
                    <div className="relative z-10 w-full max-w-md rounded-[20px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 animate-erp-fade-up">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">{editingItem ? 'Edit Period' : 'Add Period'}</h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                            <FormField label="Class (leave Global for shared default)" error={errors.school_class_id}>
                                <select
                                    value={data.school_class_id}
                                    onChange={(e) => setData('school_class_id', e.target.value)}
                                    className="erp-input"
                                >
                                    <option value="">Global (All Classes)</option>
                                    {classes.map((c) => (
                                        <option key={c.id} value={String(c.id)}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </FormField>
                            <FormField label="Period Name" required error={errors.name}>
                                <input type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="Period 1 / Lunch Break" className="erp-input" />
                            </FormField>
                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Start Time" required error={errors.start_time}>
                                    <input type="time" value={data.start_time} onChange={(e) => setData('start_time', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="End Time" required error={errors.end_time}>
                                    <input type="time" value={data.end_time} onChange={(e) => setData('end_time', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>
                            <div className="grid grid-cols-3 gap-3 items-center">
                                <FormField label="Order" error={errors.sort_order}>
                                    <input type="number" value={data.sort_order} onChange={(e) => setData('sort_order', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Status" error={errors.status}>
                                    <select value={data.status} onChange={(e) => setData('status', e.target.value)} className="erp-input">
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </FormField>
                                <label className="inline-flex items-center gap-2 pt-5 cursor-pointer">
                                    <input type="checkbox" checked={data.is_break} onChange={(e) => setData('is_break', e.target.checked)} className="h-4 w-4 rounded border-slate-300 accent-blue-600" />
                                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Is Break</span>
                                </label>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={processing}>Save</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteItem)}
                title="Delete Period"
                message={`Delete "${deleteItem?.name}"?`}
                onConfirm={() => router.delete(`/admin/timetables/periods/${deleteItem.id}`, { onFinish: () => setDeleteItem(null) })}
                onCancel={() => setDeleteItem(null)}
            />
        </AdminLayout>
    );
}
