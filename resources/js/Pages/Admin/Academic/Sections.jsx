import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Edit2, Layers, Plus, Search, Trash2, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import ConfirmModal from '../../../Components/UI/ConfirmModal';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function Sections({ sections, classes, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [classFilter, setClassFilter] = useState(filters.school_class_id || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteItem, setDeleteItem] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        school_class_id: classes[0]?.id ?? '',
        name: '',
        capacity: 40,
        room_number: '',
        status: 'active',
    });

    const applyFilters = (nextSearch = search, nextClass = classFilter, nextStatus = statusFilter) => {
        router.get('/admin/academic/sections', {
            search: nextSearch || undefined,
            school_class_id: nextClass || undefined,
            status: nextStatus || undefined,
        }, { preserveState: true, replace: true });
    };

    const openCreate = () => {
        setEditingItem(null);
        reset();
        setData('school_class_id', classes[0]?.id ?? '');
        clearErrors();
        setModalOpen(true);
    };

    const openEdit = (item) => {
        setEditingItem(item);
        clearErrors();
        setData({
            school_class_id: item.school_class_id,
            name: item.name,
            capacity: item.capacity,
            room_number: item.room_number ?? '',
            status: item.status,
        });
        setModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingItem) {
            put(`/admin/academic/sections/${editingItem.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/admin/academic/sections', {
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
        router.delete(`/admin/academic/sections/${deleteItem.id}`, {
            onFinish: () => {
                setDeleting(false);
                setDeleteItem(null);
            },
        });
    };

    return (
        <AdminLayout
            title="Sections"
            subtitle="Manage class sections, room numbers, and seating capacity"
            actions={
                <Button icon={Plus} onClick={openCreate}>
                    Add Section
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
                            applyFilters(e.target.value, classFilter, statusFilter);
                        }}
                        placeholder="Search sections by name or room..."
                        className="erp-input pl-10"
                    />
                </div>
                <select
                    value={classFilter}
                    onChange={(e) => {
                        setClassFilter(e.target.value);
                        applyFilters(search, e.target.value, statusFilter);
                    }}
                    className="erp-input w-full sm:w-48"
                >
                    <option value="">All Classes</option>
                    {classes.map((cls) => (
                        <option key={cls.id} value={cls.id}>{cls.name} ({cls.code})</option>
                    ))}
                </select>
                <select
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value);
                        applyFilters(search, classFilter, e.target.value);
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
                    { key: 'class', label: 'Class' },
                    { key: 'name', label: 'Section' },
                    { key: 'room', label: 'Room' },
                    { key: 'capacity', label: 'Capacity' },
                    { key: 'status', label: 'Status' },
                    { key: 'actions', label: 'Actions', className: 'text-right' },
                ]}
                isEmpty={sections.data.length === 0}
                emptyState={
                    <EmptyState
                        icon={Layers}
                        title="No sections found"
                        description="Create sections under your school classes to organize student batches."
                        action={<Button icon={Plus} onClick={openCreate}>Add Section</Button>}
                    />
                }
                paginationLinks={sections.links}
                paginationMeta={{ from: sections.from, to: sections.to, total: sections.total }}
            >
                {sections.data.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300 font-medium">
                            {item.school_class ? `${item.school_class.name} (${item.school_class.code})` : '—'}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">{item.name}</td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{item.room_number || '—'}</td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{item.capacity} students</td>
                        <td className="px-4 py-3.5"><StatusBadge status={item.status} /></td>
                        <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => openEdit(item)}
                                    className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                                    title="Edit section"
                                >
                                    <Edit2 className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setDeleteItem(item)}
                                    className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-400 transition-colors"
                                    title="Delete section"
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
                                {editingItem ? 'Edit Section' : 'Create Section'}
                            </h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                            <FormField label="Class" required error={errors.school_class_id}>
                                <select
                                    value={data.school_class_id}
                                    onChange={(e) => setData('school_class_id', e.target.value)}
                                    className="erp-input"
                                >
                                    <option value="">Select class</option>
                                    {classes.map((cls) => (
                                        <option key={cls.id} value={cls.id}>{cls.name} ({cls.code})</option>
                                    ))}
                                </select>
                            </FormField>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField label="Section Name" required error={errors.name}>
                                    <input
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="e.g. A"
                                        className="erp-input"
                                    />
                                </FormField>
                                <FormField label="Capacity" required error={errors.capacity}>
                                    <input
                                        type="number"
                                        min="1"
                                        max="500"
                                        value={data.capacity}
                                        onChange={(e) => setData('capacity', e.target.value)}
                                        className="erp-input"
                                    />
                                </FormField>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField label="Room Number" error={errors.room_number}>
                                    <input
                                        type="text"
                                        value={data.room_number}
                                        onChange={(e) => setData('room_number', e.target.value)}
                                        placeholder="e.g. B-204"
                                        className="erp-input"
                                    />
                                </FormField>
                                <FormField label="Status" required error={errors.status}>
                                    <select value={data.status} onChange={(e) => setData('status', e.target.value)} className="erp-input">
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </FormField>
                            </div>

                            <div className="flex justify-end gap-2.5 pt-2">
                                <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={processing}>
                                    {editingItem ? 'Save Changes' : 'Create Section'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteItem)}
                title="Delete Section"
                message={`Are you sure you want to delete section "${deleteItem?.name}"?`}
                confirmLabel="Delete"
                processing={deleting}
                onCancel={() => setDeleteItem(null)}
                onConfirm={handleDelete}
            />
        </AdminLayout>
    );
}
