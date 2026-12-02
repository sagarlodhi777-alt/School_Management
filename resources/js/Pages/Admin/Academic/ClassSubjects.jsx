import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Edit2, GitBranch, Plus, Trash2, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import ConfirmModal from '../../../Components/UI/ConfirmModal';
import Pagination from '../../../Components/UI/Pagination';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function ClassSubjects({ mappings, academicYears, classes, subjects, filters }) {
    const [yearFilter, setYearFilter] = useState(filters.academic_year_id || '');
    const [classFilter, setClassFilter] = useState(filters.school_class_id || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteItem, setDeleteItem] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const defaultYearId = academicYears.find((y) => y.is_current)?.id || academicYears[0]?.id || '';

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        academic_year_id: defaultYearId,
        school_class_id: classes[0]?.id || '',
        subject_id: subjects[0]?.id || '',
        is_compulsory: true,
        weekly_periods: 5,
        full_marks: 100,
        pass_marks: 33,
        status: 'active',
    });

    const applyFilters = (nextYear = yearFilter, nextClass = classFilter, nextStatus = statusFilter) => {
        router.get('/admin/academic/class-subjects', {
            academic_year_id: nextYear || undefined,
            school_class_id: nextClass || undefined,
            status: nextStatus || undefined,
        }, { preserveState: true, replace: true });
    };

    const openCreate = () => {
        setEditingItem(null);
        reset();
        setData({
            academic_year_id: defaultYearId,
            school_class_id: classes[0]?.id || '',
            subject_id: subjects[0]?.id || '',
            is_compulsory: true,
            weekly_periods: 5,
            full_marks: 100,
            pass_marks: 33,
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
            subject_id: item.subject_id,
            is_compulsory: Boolean(item.is_compulsory),
            weekly_periods: item.weekly_periods,
            full_marks: item.full_marks,
            pass_marks: item.pass_marks,
            status: item.status,
        });
        setModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingItem) {
            put(`/admin/academic/class-subjects/${editingItem.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/admin/academic/class-subjects', {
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
        router.delete(`/admin/academic/class-subjects/${deleteItem.id}`, {
            onFinish: () => {
                setDeleting(false);
                setDeleteItem(null);
            },
        });
    };

    return (
        <AdminLayout
            title="Class-Subject Mapping"
            subtitle="Assign subjects to classes per academic year with periods & marks"
            actions={
                <button
                    type="button"
                    onClick={openCreate}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0b1736] px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-900 transition shadow-xs"
                >
                    <Plus className="h-4 w-4" />
                    <span>Assign Subject</span>
                </button>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-wrap items-center gap-3">
                    <select
                        value={yearFilter}
                        onChange={(e) => {
                            setYearFilter(e.target.value);
                            applyFilters(e.target.value, classFilter, statusFilter);
                        }}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
                    >
                        <option value="">All Academic Years</option>
                        {academicYears.map((y) => (
                            <option key={y.id} value={y.id}>{y.name}</option>
                        ))}
                    </select>
                    <select
                        value={classFilter}
                        onChange={(e) => {
                            setClassFilter(e.target.value);
                            applyFilters(yearFilter, e.target.value, statusFilter);
                        }}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
                    >
                        <option value="">All Classes</option>
                        {classes.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            applyFilters(yearFilter, classFilter, e.target.value);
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
                                <th className="px-5 py-3.5">Academic Year</th>
                                <th className="px-5 py-3.5">Class</th>
                                <th className="px-5 py-3.5">Subject</th>
                                <th className="px-5 py-3.5">Periods/Wk</th>
                                <th className="px-5 py-3.5">Marks (Pass/Full)</th>
                                <th className="px-5 py-3.5">Type</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {mappings.data.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-5 py-12 text-center text-slate-500">
                                        <GitBranch className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                                        <p className="font-medium text-slate-700">No class-subject mappings found</p>
                                    </td>
                                </tr>
                            ) : (
                                mappings.data.map((item) => (
                                    <tr key={item.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-3.5 text-slate-700">{item.academic_year?.name}</td>
                                        <td className="px-5 py-3.5 font-semibold text-slate-900">{item.school_class?.name}</td>
                                        <td className="px-5 py-3.5">
                                            <span className="font-medium text-slate-900">{item.subject?.name}</span>{' '}
                                            <span className="font-mono text-xs text-slate-400">({item.subject?.code})</span>
                                        </td>
                                        <td className="px-5 py-3.5 text-slate-600">{item.weekly_periods}</td>
                                        <td className="px-5 py-3.5 text-slate-600">{item.pass_marks} / {item.full_marks}</td>
                                        <td className="px-5 py-3.5">
                                            <span className="text-xs font-medium text-slate-600">
                                                {item.is_compulsory ? 'Compulsory' : 'Elective'}
                                            </span>
                                        </td>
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

                <Pagination links={mappings.links} meta={mappings} />
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setModalOpen(false)} />
                    <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                            <h3 className="text-base font-bold text-slate-900">
                                {editingItem ? 'Edit Class-Subject Mapping' : 'Assign Subject to Class'}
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

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Class</label>
                                    <select
                                        value={data.school_class_id}
                                        onChange={(e) => setData('school_class_id', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="">Select Class</option>
                                        {classes.map((c) => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                    {errors.school_class_id && <p className="mt-1 text-xs text-rose-600">{errors.school_class_id}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                                    <select
                                        value={data.subject_id}
                                        onChange={(e) => setData('subject_id', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="">Select Subject</option>
                                        {subjects.map((s) => (
                                            <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                                        ))}
                                    </select>
                                    {errors.subject_id && <p className="mt-1 text-xs text-rose-600">{errors.subject_id}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Weekly Periods</label>
                                    <input
                                        type="number"
                                        value={data.weekly_periods}
                                        onChange={(e) => setData('weekly_periods', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                    {errors.weekly_periods && <p className="mt-1 text-xs text-rose-600">{errors.weekly_periods}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Full Marks</label>
                                    <input
                                        type="number"
                                        value={data.full_marks}
                                        onChange={(e) => setData('full_marks', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                    {errors.full_marks && <p className="mt-1 text-xs text-rose-600">{errors.full_marks}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Pass Marks</label>
                                    <input
                                        type="number"
                                        value={data.pass_marks}
                                        onChange={(e) => setData('pass_marks', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                    {errors.pass_marks && <p className="mt-1 text-xs text-rose-600">{errors.pass_marks}</p>}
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
                                        checked={data.is_compulsory}
                                        onChange={(e) => setData('is_compulsory', e.target.checked)}
                                        className="h-4 w-4 rounded border-slate-300 text-blue-600"
                                    />
                                    <span className="text-xs font-medium text-slate-700">Compulsory Subject</span>
                                </label>
                            </div>

                            <div className="pt-3 flex justify-end gap-2.5">
                                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                    Cancel
                                </button>
                                <button type="submit" disabled={processing} className="rounded-xl bg-[#0b1736] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 disabled:opacity-60">
                                    {processing ? 'Saving...' : editingItem ? 'Update Mapping' : 'Assign Subject'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteItem)}
                title="Remove Class-Subject Mapping"
                message={`Remove "${deleteItem?.subject?.name}" from "${deleteItem?.school_class?.name}"?`}
                processing={deleting}
                onConfirm={handleDelete}
                onClose={() => setDeleteItem(null)}
            />
        </AdminLayout>
    );
}

