import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { BookOpen, Edit2, Plus, Search, Trash2, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import ConfirmModal from '../../../Components/UI/ConfirmModal';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function Subjects({ subjects, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [typeFilter, setTypeFilter] = useState(filters.type || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteItem, setDeleteItem] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        code: '',
        type: 'theory',
        description: '',
        status: 'active',
    });

    const applyFilters = (nextSearch = search, nextType = typeFilter, nextStatus = statusFilter) => {
        router.get('/admin/academic/subjects', {
            search: nextSearch || undefined,
            type: nextType || undefined,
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
            code: item.code,
            type: item.type,
            description: item.description ?? '',
            status: item.status,
        });
        setModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingItem) {
            put(`/admin/academic/subjects/${editingItem.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/admin/academic/subjects', {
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
        router.delete(`/admin/academic/subjects/${deleteItem.id}`, {
            onFinish: () => {
                setDeleting(false);
                setDeleteItem(null);
            },
        });
    };

    return (
        <AdminLayout
            title="Subjects"
            subtitle="Manage curriculum subjects and assessment types"
            actions={
                <Button icon={Plus} onClick={openCreate}>
                    Add Subject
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
                            applyFilters(e.target.value, typeFilter, statusFilter);
                        }}
                        placeholder="Search subjects by name or code..."
                        className="erp-input pl-10"
                    />
                </div>
                <select
                    value={typeFilter}
                    onChange={(e) => {
                        setTypeFilter(e.target.value);
                        applyFilters(search, e.target.value, statusFilter);
                    }}
                    className="erp-input w-full sm:w-40"
                >
                    <option value="">All Types</option>
                    <option value="theory">Theory</option>
                    <option value="practical">Practical</option>
                    <option value="both">Both</option>
                </select>
                <select
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value);
                        applyFilters(search, typeFilter, e.target.value);
                    }}
                    className="erp-input w-full sm:w-40"
                >
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>
            </div>

            <DataTable
                columns={[
                    { key: 'name', label: 'Subject Name' },
                    { key: 'code', label: 'Code' },
                    { key: 'type', label: 'Type' },
                    { key: 'mappings', label: 'Class Mappings' },
                    { key: 'status', label: 'Status' },
                    { key: 'actions', label: 'Actions', className: 'text-right' },
                ]}
                isEmpty={subjects.data.length === 0}
                emptyState={
                    <EmptyState
                        icon={BookOpen}
                        title="No subjects found"
                        description="Create your curriculum subjects to assign them to classes."
                        action={<Button icon={Plus} onClick={openCreate}>Add Subject</Button>}
                    />
                }
                paginationLinks={subjects.links}
                paginationMeta={{ from: subjects.from, to: subjects.to, total: subjects.total }}
            >
                {subjects.data.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-4 py-3.5">
                            <div className="font-semibold text-slate-900 dark:text-white">{item.name}</div>
                            {item.description && <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">{item.description}</div>}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">{item.code}</td>
                        <td className="px-4 py-3.5 capitalize text-slate-600 dark:text-slate-300">{item.type}</td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{item.class_subjects_count}</td>
                        <td className="px-4 py-3.5"><StatusBadge status={item.status} /></td>
                        <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => openEdit(item)}
                                    className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                                    title="Edit subject"
                                >
                                    <Edit2 className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setDeleteItem(item)}
                                    className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-400 transition-colors"
                                    title="Delete subject"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </td>
                    </tr>
                ))}
            </DataTable>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-lg rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                                {editingItem ? 'Edit Subject' : 'Create Subject'}
                            </h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField label="Subject Name" required error={errors.name}>
                                    <input
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="e.g. Mathematics"
                                        className="erp-input"
                                    />
                                </FormField>
                                <FormField label="Code" required error={errors.code}>
                                    <input
                                        type="text"
                                        value={data.code}
                                        onChange={(e) => setData('code', e.target.value)}
                                        placeholder="e.g. MATH101"
                                        className="erp-input"
                                    />
                                </FormField>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField label="Type" required error={errors.type}>
                                    <select value={data.type} onChange={(e) => setData('type', e.target.value)} className="erp-input">
                                        <option value="theory">Theory</option>
                                        <option value="practical">Practical</option>
                                        <option value="both">Both</option>
                                    </select>
                                </FormField>
                                <FormField label="Status" required error={errors.status}>
                                    <select value={data.status} onChange={(e) => setData('status', e.target.value)} className="erp-input">
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </FormField>
                            </div>

                            <FormField label="Description" error={errors.description}>
                                <textarea
                                    rows="3"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    className="erp-input"
                                />
                            </FormField>

                            <div className="flex justify-end gap-2.5 pt-2">
                                <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={processing}>
                                    {editingItem ? 'Save Changes' : 'Create Subject'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteItem)}
                title="Delete Subject"
                message={`Are you sure you want to delete "${deleteItem?.name}"?`}
                confirmLabel="Delete"
                processing={deleting}
                onCancel={() => setDeleteItem(null)}
                onConfirm={handleDelete}
            />
        </AdminLayout>
    );
}
