import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Edit2, FolderKanban, Plus, Search, Trash2, X } from 'lucide-react';
import AccountantLayout from '../../Layouts/AccountantLayout';
import Button from '../../Components/UI/Button';
import ConfirmModal from '../../Components/UI/ConfirmModal';
import DataTable from '../../Components/UI/DataTable';
import EmptyState from '../../Components/UI/EmptyState';
import FormField from '../../Components/UI/FormField';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function AccountantFeeCategories({ categories, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteItem, setDeleteItem] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        code: '',
        description: '',
        status: 'active',
    });

    const applyFilters = (nextSearch = search, nextStatus = statusFilter) => {
        router.get('/accountant/fee-categories', {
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
        setData({ name: item.name, code: item.code, description: item.description ?? '', status: item.status });
        setModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingItem) {
            put(`/accountant/fee-categories/${editingItem.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/accountant/fee-categories', { onSuccess: () => { reset(); setModalOpen(false); } });
        }
    };

    const handleDelete = () => {
        if (!deleteItem) return;
        setDeleting(true);
        router.delete(`/accountant/fee-categories/${deleteItem.id}`, {
            onFinish: () => {
                setDeleting(false);
                setDeleteItem(null);
            },
        });
    };

    return (
        <AccountantLayout
            title="Fee Categories"
            subtitle="Manage admission, tuition, examination, transport, and other fee types"
            actions={
                <Button variant="emerald" icon={Plus} onClick={openCreate}>
                    Add Category
                </Button>
            }
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); applyFilters(e.target.value, statusFilter); }}
                        placeholder="Search fee categories..."
                        className="erp-input pl-10"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value); applyFilters(search, e.target.value); }}
                    className="erp-input w-full sm:w-44"
                >
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>
            </div>

            <DataTable
                columns={[
                    { key: 'name', label: 'Category' },
                    { key: 'code', label: 'Fee Type' },
                    { key: 'structures', label: 'Structures' },
                    { key: 'status', label: 'Status' },
                    { key: 'actions', label: 'Actions', className: 'text-right' },
                ]}
                isEmpty={categories.data.length === 0}
                emptyState={
                    <EmptyState
                        icon={FolderKanban}
                        accent="emerald"
                        title="No fee categories found"
                        description="Create fee categories like Tuition, Transport, or Examination fees."
                        action={<Button variant="emerald" icon={Plus} onClick={openCreate}>Add Category</Button>}
                    />
                }
                paginationLinks={categories.links}
                paginationMeta={{ from: categories.from, to: categories.to, total: categories.total }}
            >
                {categories.data.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">{item.name}</td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">{item.code}</td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{item.structures_count}</td>
                        <td className="px-4 py-3.5"><StatusBadge status={item.status} /></td>
                        <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => openEdit(item)}
                                    className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                                    title="Edit category"
                                >
                                    <Edit2 className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setDeleteItem(item)}
                                    className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-400 transition-colors"
                                    title="Delete category"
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
                    <div className="relative z-10 w-full max-w-md rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{editingItem ? 'Edit Fee Category' : 'Add Fee Category'}</h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-4 w-4" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                            <FormField label="Name" required error={errors.name}>
                                <input type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="e.g. Tuition Fee" className="erp-input" />
                            </FormField>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField label="Fee Type" required error={errors.code}>
                                    <input type="text" value={data.code} onChange={(e) => setData('code', e.target.value)} placeholder="e.g. Tuition / Exam" className="erp-input" />
                                </FormField>
                                <FormField label="Status" required error={errors.status}>
                                    <select value={data.status} onChange={(e) => setData('status', e.target.value)} className="erp-input">
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </FormField>
                            </div>
                            <FormField label="Description" error={errors.description}>
                                <textarea rows={2} value={data.description} onChange={(e) => setData('description', e.target.value)} className="erp-input" />
                            </FormField>
                            <div className="flex justify-end gap-2.5 pt-2">
                                <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
                                <Button type="submit" variant="emerald" loading={processing}>Save</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteItem)}
                title="Delete Fee Category"
                message={`Delete "${deleteItem?.name}"?`}
                confirmLabel="Delete"
                processing={deleting}
                onConfirm={handleDelete}
                onCancel={() => setDeleteItem(null)}
            />
        </AccountantLayout>
    );
}
