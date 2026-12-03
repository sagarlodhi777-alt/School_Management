import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Edit2, FolderKanban, Plus, Search, Trash2, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import ConfirmModal from '../../../Components/UI/ConfirmModal';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function AdminFeeCategories({ categories, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteItem, setDeleteItem] = useState(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        code: '',
        description: '',
        status: 'active',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingItem) {
            put(`/admin/fees/categories/${editingItem.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/admin/fees/categories', { onSuccess: () => { reset(); setModalOpen(false); } });
        }
    };

    return (
        <AdminLayout
            title="Fee Categories"
            subtitle="Create and govern fee categories used by the Accountant Panel"
            actions={
                <Button
                    icon={Plus}
                    onClick={() => { setEditingItem(null); reset(); clearErrors(); setModalOpen(true); }}
                >
                    Add Fee Category
                </Button>
            }
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs">
                <div className="relative max-w-sm">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            router.get('/admin/fees/categories', { search: e.target.value || undefined }, { preserveState: true, replace: true });
                        }}
                        placeholder="Search fee categories..."
                        className="erp-input pl-10"
                    />
                </div>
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
                        title="No fee categories found."
                        description="Add a fee category to organize tuition, exam, or transport fee structures."
                    />
                }
                paginationLinks={categories.links}
                paginationMeta={categories}
            >
                {categories.data.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">{item.name}</td>
                        <td className="px-5 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">{item.code}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300 tabular-nums">{item.structures_count}</td>
                        <td className="px-5 py-3.5"><StatusBadge status={item.status} /></td>
                        <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => { setEditingItem(item); clearErrors(); setData({ name: item.name, code: item.code, description: item.description ?? '', status: item.status }); setModalOpen(true); }}
                                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                    <Edit2 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setDeleteItem(item)}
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
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">{editingItem ? 'Edit Fee Category' : 'Add Fee Category'}</h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                            <FormField label="Name" required error={errors.name}>
                                <input type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} className="erp-input" />
                            </FormField>
                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Fee Type" required error={errors.code}>
                                    <input type="text" value={data.code} onChange={(e) => setData('code', e.target.value)} placeholder="e.g. Tuition / Exam" className="erp-input" />
                                </FormField>
                                <FormField label="Status" error={errors.status}>
                                    <select value={data.status} onChange={(e) => setData('status', e.target.value)} className="erp-input">
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </FormField>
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
                title="Delete Fee Category"
                message={`Delete "${deleteItem?.name}"?`}
                onConfirm={() => router.delete(`/admin/fees/categories/${deleteItem.id}`, { onFinish: () => setDeleteItem(null) })}
                onCancel={() => setDeleteItem(null)}
            />
        </AdminLayout>
    );
}
