import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Edit2, FolderKanban, Plus, Search, Trash2, X } from 'lucide-react';
import AccountantLayout from '../../Layouts/AccountantLayout';
import ConfirmModal from '../../Components/UI/ConfirmModal';
import Pagination from '../../Components/UI/Pagination';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function AccountantFeeCategories({ categories, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteItem, setDeleteItem] = useState(null);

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

    return (
        <AccountantLayout
            title="Fee Categories"
            subtitle="Manage admission, tuition, examination, transport, and other fee types"
            actions={
                <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 rounded-xl bg-[#042f2e] px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-900 transition">
                    <Plus className="h-4 w-4" />
                    <span>Add Category</span>
                </button>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-wrap items-center gap-3">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => { setSearch(e.target.value); applyFilters(e.target.value, statusFilter); }}
                            placeholder="Search fee categories..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm outline-none focus:border-teal-500 focus:bg-white"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => { setStatusFilter(e.target.value); applyFilters(search, e.target.value); }}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none"
                    >
                        <option value="">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3.5">Category</th>
                                <th className="px-5 py-3.5">Fee Type</th>
                                <th className="px-5 py-3.5">Structures</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {categories.data.length === 0 ? (
                                <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-500"><FolderKanban className="mx-auto h-8 w-8 text-slate-300 mb-2" />No fee categories found.</td></tr>
                            ) : (
                                categories.data.map((item) => (
                                    <tr key={item.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-3.5 font-semibold text-slate-900">{item.name}</td>
                                        <td className="px-5 py-3.5 font-mono text-xs text-slate-600">{item.code}</td>
                                        <td className="px-5 py-3.5 text-slate-600">{item.structures_count}</td>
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
                <Pagination links={categories.links} meta={categories} />
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setModalOpen(false)} />
                    <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                            <h3 className="text-base font-bold text-slate-900">{editingItem ? 'Edit Fee Category' : 'Add Fee Category'}</h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Name</label>
                                <input type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="e.g. Tuition Fee" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Fee Type</label>
                                    <input type="text" value={data.code} onChange={(e) => setData('code', e.target.value)} placeholder="e.g. Tuition / Exam" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                    {errors.code && <p className="mt-1 text-xs text-rose-600">{errors.code}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                                    <select value={data.status} onChange={(e) => setData('status', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                                <textarea rows={2} value={data.description} onChange={(e) => setData('description', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
                                <button type="submit" disabled={processing} className="rounded-xl bg-[#042f2e] px-4 py-2 text-xs font-semibold text-white hover:bg-teal-900">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteItem)}
                title="Delete Fee Category"
                message={`Delete "${deleteItem?.name}"?`}
                onConfirm={() => router.delete(`/accountant/fee-categories/${deleteItem.id}`, { onFinish: () => setDeleteItem(null) })}
                onClose={() => setDeleteItem(null)}
            />
        </AccountantLayout>
    );
}

