import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Calendar, Edit2, Plus, Search, Star, Trash2, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import ConfirmModal from '../../../Components/UI/ConfirmModal';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function AcademicYears({ academicYears, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteItem, setDeleteItem] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        start_date: '',
        end_date: '',
        is_current: false,
        status: 'active',
    });

    const applyFilters = (nextSearch = search, nextStatus = statusFilter) => {
        router.get('/admin/academic/years', {
            search: nextSearch || undefined,
            status: nextStatus || undefined,
        }, { preserveState: true, replace: true });
    };

    const openCreate = () => {
        setEditingItem(null);
        reset();
        clearErrors();
        setModalOpen(true);
    };

    const openEdit = (item) => {
        setEditingItem(item);
        clearErrors();
        setData({
            name: item.name,
            start_date: item.start_date,
            end_date: item.end_date,
            is_current: Boolean(item.is_current),
            status: item.status,
        });
        setModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingItem) {
            put(`/admin/academic/years/${editingItem.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/admin/academic/years', {
                onSuccess: () => {
                    reset();
                    setModalOpen(false);
                },
            });
        }
    };

    const handleDelete = () => {
        if (!deleteItem) return;
        setDeleting(true);
        router.delete(`/admin/academic/years/${deleteItem.id}`, {
            onFinish: () => {
                setDeleting(false);
                setDeleteItem(null);
            },
        });
    };

    return (
        <AdminLayout
            title="Academic Years"
            subtitle="Define school academic years and set the current active year"
            actions={
                <Button icon={Plus} onClick={openCreate}>
                    Add Academic Year
                </Button>
            }
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            applyFilters(e.target.value, statusFilter);
                        }}
                        placeholder="Search academic years..."
                        className="erp-input pl-10"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value);
                        applyFilters(search, e.target.value);
                    }}
                    className="erp-input w-full sm:w-44"
                >
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>
            </div>

            <DataTable
                columns={[
                    { key: 'name', label: 'Academic Year' },
                    { key: 'start', label: 'Start Date' },
                    { key: 'end', label: 'End Date' },
                    { key: 'sessions', label: 'Sessions' },
                    { key: 'status', label: 'Status' },
                    { key: 'actions', label: 'Actions', className: 'text-right' },
                ]}
                isEmpty={academicYears.data.length === 0}
                emptyState={
                    <EmptyState
                        icon={Calendar}
                        title="No academic years found"
                        description="Create your first academic year to get started."
                    />
                }
                paginationLinks={academicYears.links}
                paginationMeta={academicYears}
            >
                {academicYears.data.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                            <div className="flex items-center gap-2">
                                <span>{item.name}</span>
                                {item.is_current && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/30 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                                        <Star className="h-3 w-3 fill-blue-600 dark:fill-blue-400" />
                                        Current
                                    </span>
                                )}
                            </div>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{item.start_date}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{item.end_date}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300 tabular-nums">{item.sessions_count}</td>
                        <td className="px-5 py-3.5"><StatusBadge status={item.status} /></td>
                        <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                                <button type="button" onClick={() => openEdit(item)} className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" title="Edit">
                                    <Edit2 className="h-3.5 w-3.5" />
                                </button>
                                <button type="button" onClick={() => setDeleteItem(item)} className="rounded-lg border border-rose-200 dark:border-rose-500/30 p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 cursor-pointer" title="Delete">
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
                    <div className="relative z-10 w-full max-w-lg rounded-[20px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 animate-erp-fade-up">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">
                                {editingItem ? 'Edit Academic Year' : 'Add Academic Year'}
                            </h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                            <FormField label="Academic Year Name" required error={errors.name}>
                                <input type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="e.g. 2026-2027" className="erp-input" />
                            </FormField>

                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Start Date" required error={errors.start_date}>
                                    <input type="date" value={data.start_date} onChange={(e) => setData('start_date', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="End Date" required error={errors.end_date}>
                                    <input type="date" value={data.end_date} onChange={(e) => setData('end_date', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>

                            <div className="grid grid-cols-2 gap-3 items-center">
                                <FormField label="Status" error={errors.status}>
                                    <select value={data.status} onChange={(e) => setData('status', e.target.value)} className="erp-input">
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </FormField>
                                <label className="inline-flex items-center gap-2 pt-5 cursor-pointer">
                                    <input type="checkbox" checked={data.is_current} onChange={(e) => setData('is_current', e.target.checked)} className="h-4 w-4 rounded border-slate-300 accent-blue-600" />
                                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Set as Current Year</span>
                                </label>
                            </div>

                            <div className="pt-3 flex justify-end gap-2.5">
                                <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={processing}>
                                    {processing ? 'Saving...' : editingItem ? 'Update Year' : 'Create Year'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteItem)}
                title="Delete Academic Year"
                message={`Are you sure you want to delete "${deleteItem?.name}"? Associated sessions may also be affected.`}
                processing={deleting}
                onConfirm={handleDelete}
                onCancel={() => setDeleteItem(null)}
            />
        </AdminLayout>
    );
}
