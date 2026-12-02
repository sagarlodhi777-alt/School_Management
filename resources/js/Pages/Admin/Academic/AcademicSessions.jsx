import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { CalendarRange, Edit2, Plus, Search, Star, Trash2, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import ConfirmModal from '../../../Components/UI/ConfirmModal';
import Pagination from '../../../Components/UI/Pagination';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function AcademicSessions({ sessions, academicYears, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [yearFilter, setYearFilter] = useState(filters.academic_year_id || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteItem, setDeleteItem] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        academic_year_id: academicYears[0]?.id || '',
        name: '',
        start_date: '',
        end_date: '',
        is_current: false,
        status: 'active',
    });

    const applyFilters = (nextSearch = search, nextYear = yearFilter, nextStatus = statusFilter) => {
        router.get('/admin/academic/sessions', {
            search: nextSearch || undefined,
            academic_year_id: nextYear || undefined,
            status: nextStatus || undefined,
        }, { preserveState: true, replace: true });
    };

    const openCreate = () => {
        setEditingItem(null);
        reset();
        setData('academic_year_id', academicYears[0]?.id || '');
        clearErrors();
        setModalOpen(true);
    };

    const openEdit = (item) => {
        setEditingItem(item);
        clearErrors();
        setData({
            academic_year_id: item.academic_year_id,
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
            put(`/admin/academic/sessions/${editingItem.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/admin/academic/sessions', {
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
        router.delete(`/admin/academic/sessions/${deleteItem.id}`, {
            onFinish: () => {
                setDeleting(false);
                setDeleteItem(null);
            },
        });
    };

    return (
        <AdminLayout
            title="Academic Sessions"
            subtitle="Manage terms and sessions within each academic year"
            actions={
                <button
                    type="button"
                    onClick={openCreate}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0b1736] px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-900 transition shadow-xs"
                >
                    <Plus className="h-4 w-4" />
                    <span>Add Session</span>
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
                            onChange={(e) => {
                                setSearch(e.target.value);
                                applyFilters(e.target.value, yearFilter, statusFilter);
                            }}
                            placeholder="Search sessions..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
                        />
                    </div>
                    <select
                        value={yearFilter}
                        onChange={(e) => {
                            setYearFilter(e.target.value);
                            applyFilters(search, e.target.value, statusFilter);
                        }}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
                    >
                        <option value="">All Academic Years</option>
                        {academicYears.map((y) => (
                            <option key={y.id} value={y.id}>{y.name}</option>
                        ))}
                    </select>
                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            applyFilters(search, yearFilter, e.target.value);
                        }}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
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
                                <th className="px-5 py-3.5">Session Name</th>
                                <th className="px-5 py-3.5">Academic Year</th>
                                <th className="px-5 py-3.5">Start Date</th>
                                <th className="px-5 py-3.5">End Date</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {sessions.data.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                                        <CalendarRange className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                                        <p className="font-medium text-slate-700">No academic sessions found</p>
                                    </td>
                                </tr>
                            ) : (
                                sessions.data.map((item) => (
                                    <tr key={item.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-3.5 font-semibold text-slate-900">
                                            <div className="flex items-center gap-2">
                                                <span>{item.name}</span>
                                                {item.is_current && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                                                        <Star className="h-3 w-3 fill-blue-600" />
                                                        Current
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5 text-slate-600">{item.academic_year?.name}</td>
                                        <td className="px-5 py-3.5 text-slate-600">{item.start_date}</td>
                                        <td className="px-5 py-3.5 text-slate-600">{item.end_date}</td>
                                        <td className="px-5 py-3.5"><StatusBadge status={item.status} /></td>
                                        <td className="px-5 py-3.5 text-right">
                                            <div className="inline-flex items-center gap-1.5">
                                                <button type="button" onClick={() => openEdit(item)} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100">
                                                    <Edit2 className="h-3.5 w-3.5" />
                                                </button>
                                                <button type="button" onClick={() => setDeleteItem(item)} className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50">
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination links={sessions.links} meta={sessions} />
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setModalOpen(false)} />
                    <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                            <h3 className="text-base font-bold text-slate-900">
                                {editingItem ? 'Edit Academic Session' : 'Add Academic Session'}
                            </h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Year</label>
                                <select
                                    value={data.academic_year_id}
                                    onChange={(e) => setData('academic_year_id', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                                >
                                    <option value="">Select Academic Year</option>
                                    {academicYears.map((y) => (
                                        <option key={y.id} value={y.id}>{y.name}</option>
                                    ))}
                                </select>
                                {errors.academic_year_id && <p className="mt-1 text-xs text-rose-600">{errors.academic_year_id}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Session Name</label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="e.g. Term 1 / Fall Semester"
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                                />
                                {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
                                    <input
                                        type="date"
                                        value={data.start_date}
                                        onChange={(e) => setData('start_date', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                    {errors.start_date && <p className="mt-1 text-xs text-rose-600">{errors.start_date}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">End Date</label>
                                    <input
                                        type="date"
                                        value={data.end_date}
                                        onChange={(e) => setData('end_date', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                    {errors.end_date && <p className="mt-1 text-xs text-rose-600">{errors.end_date}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 items-center">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                                    <select
                                        value={data.status}
                                        onChange={(e) => setData('status', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </div>
                                <label className="inline-flex items-center gap-2 pt-5 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.is_current}
                                        onChange={(e) => setData('is_current', e.target.checked)}
                                        className="h-4 w-4 rounded border-slate-300 text-blue-600"
                                    />
                                    <span className="text-xs font-medium text-slate-700">Set as Current Session</span>
                                </label>
                            </div>

                            <div className="pt-3 flex justify-end gap-2.5">
                                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                    Cancel
                                </button>
                                <button type="submit" disabled={processing} className="rounded-xl bg-[#0b1736] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 disabled:opacity-60">
                                    {processing ? 'Saving...' : editingItem ? 'Update Session' : 'Create Session'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteItem)}
                title="Delete Academic Session"
                message={`Are you sure you want to delete "${deleteItem?.name}"?`}
                processing={deleting}
                onConfirm={handleDelete}
                onClose={() => setDeleteItem(null)}
            />
        </AdminLayout>
    );
}

