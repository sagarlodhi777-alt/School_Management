import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { BookMarked, Edit2, Plus, Trash2, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import ConfirmModal from '../../../Components/UI/ConfirmModal';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function ClassSubjects({ mappings, academicYears, classes, subjects, filters }) {
    const [yearFilter, setYearFilter] = useState(filters.academic_year_id || '');
    const [classFilter, setClassFilter] = useState(filters.school_class_id || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteItem, setDeleteItem] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const defaultYearId = academicYears.find((y) => y.is_current)?.id ?? academicYears[0]?.id ?? '';

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        academic_year_id: defaultYearId,
        school_class_id: classes[0]?.id ?? '',
        subject_id: subjects[0]?.id ?? '',
        is_compulsory: true,
        weekly_periods: 5,
        full_marks: 100,
        pass_marks: 35,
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
            school_class_id: classes[0]?.id ?? '',
            subject_id: subjects[0]?.id ?? '',
            is_compulsory: true,
            weekly_periods: 5,
            full_marks: 100,
            pass_marks: 35,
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
            title="Class Subjects"
            subtitle="Map subjects to classes per academic year with weekly periods and marks"
            actions={
                <Button icon={Plus} onClick={openCreate}>
                    Assign Subject
                </Button>
            }
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-3">
                <select
                    value={yearFilter}
                    onChange={(e) => {
                        setYearFilter(e.target.value);
                        applyFilters(e.target.value, classFilter, statusFilter);
                    }}
                    className="erp-input w-full sm:w-52"
                >
                    <option value="">All Academic Years</option>
                    {academicYears.map((yr) => (
                        <option key={yr.id} value={yr.id}>{yr.name}{yr.is_current ? ' (Current)' : ''}</option>
                    ))}
                </select>
                <select
                    value={classFilter}
                    onChange={(e) => {
                        setClassFilter(e.target.value);
                        applyFilters(yearFilter, e.target.value, statusFilter);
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
                        applyFilters(yearFilter, classFilter, e.target.value);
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
                    { key: 'year', label: 'Academic Year' },
                    { key: 'class', label: 'Class' },
                    { key: 'subject', label: 'Subject' },
                    { key: 'periods', label: 'Periods/Week' },
                    { key: 'marks', label: 'Marks (Pass/Full)' },
                    { key: 'status', label: 'Status' },
                    { key: 'actions', label: 'Actions', className: 'text-right' },
                ]}
                isEmpty={mappings.data.length === 0}
                emptyState={
                    <EmptyState
                        icon={BookMarked}
                        title="No class-subject mappings found"
                        description="Assign subjects to classes with weekly periods and passing marks."
                        action={<Button icon={Plus} onClick={openCreate}>Assign Subject</Button>}
                    />
                }
                paginationLinks={mappings.links}
                paginationMeta={{ from: mappings.from, to: mappings.to, total: mappings.total }}
            >
                {mappings.data.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{item.academic_year?.name ?? '—'}</td>
                        <td className="px-4 py-3.5 font-medium text-slate-800 dark:text-slate-200">{item.school_class?.name ?? '—'}</td>
                        <td className="px-4 py-3.5">
                            <div className="font-semibold text-slate-900 dark:text-white">{item.subject?.name ?? '—'}</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                                {item.subject?.code} • {item.is_compulsory ? 'Compulsory' : 'Optional'}
                            </div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{item.weekly_periods}</td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{item.pass_marks} / {item.full_marks}</td>
                        <td className="px-4 py-3.5"><StatusBadge status={item.status} /></td>
                        <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => openEdit(item)}
                                    className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                                    title="Edit mapping"
                                >
                                    <Edit2 className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setDeleteItem(item)}
                                    className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-400 transition-colors"
                                    title="Remove mapping"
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
                    <div className="w-full max-w-xl rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                                {editingItem ? 'Edit Class Subject' : 'Assign Subject to Class'}
                            </h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField label="Academic Year" required error={errors.academic_year_id}>
                                    <select value={data.academic_year_id} onChange={(e) => setData('academic_year_id', e.target.value)} className="erp-input">
                                        <option value="">Select academic year</option>
                                        {academicYears.map((yr) => (
                                            <option key={yr.id} value={yr.id}>{yr.name}</option>
                                        ))}
                                    </select>
                                </FormField>
                                <FormField label="Class" required error={errors.school_class_id}>
                                    <select value={data.school_class_id} onChange={(e) => setData('school_class_id', e.target.value)} className="erp-input">
                                        <option value="">Select class</option>
                                        {classes.map((cls) => (
                                            <option key={cls.id} value={cls.id}>{cls.name} ({cls.code})</option>
                                        ))}
                                    </select>
                                </FormField>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField label="Subject" required error={errors.subject_id}>
                                    <select value={data.subject_id} onChange={(e) => setData('subject_id', e.target.value)} className="erp-input">
                                        <option value="">Select subject</option>
                                        {subjects.map((sub) => (
                                            <option key={sub.id} value={sub.id}>{sub.name} ({sub.code})</option>
                                        ))}
                                    </select>
                                </FormField>
                                <FormField label="Status" required error={errors.status}>
                                    <select value={data.status} onChange={(e) => setData('status', e.target.value)} className="erp-input">
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </FormField>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <FormField label="Weekly Periods" required error={errors.weekly_periods}>
                                    <input
                                        type="number"
                                        min="1"
                                        max="40"
                                        value={data.weekly_periods}
                                        onChange={(e) => setData('weekly_periods', e.target.value)}
                                        className="erp-input"
                                    />
                                </FormField>
                                <FormField label="Full Marks" required error={errors.full_marks}>
                                    <input
                                        type="number"
                                        min="1"
                                        max="1000"
                                        value={data.full_marks}
                                        onChange={(e) => setData('full_marks', e.target.value)}
                                        className="erp-input"
                                    />
                                </FormField>
                                <FormField label="Pass Marks" required error={errors.pass_marks}>
                                    <input
                                        type="number"
                                        min="0"
                                        max="1000"
                                        value={data.pass_marks}
                                        onChange={(e) => setData('pass_marks', e.target.value)}
                                        className="erp-input"
                                    />
                                </FormField>
                            </div>

                            <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                                <input
                                    type="checkbox"
                                    checked={data.is_compulsory}
                                    onChange={(e) => setData('is_compulsory', e.target.checked)}
                                    className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500"
                                />
                                Compulsory subject for this class
                            </label>

                            <div className="flex justify-end gap-2.5 pt-2">
                                <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={processing}>
                                    {editingItem ? 'Save Changes' : 'Assign Subject'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteItem)}
                title="Remove Class Subject"
                message={`Remove "${deleteItem?.subject?.name ?? 'this subject'}" from "${deleteItem?.school_class?.name ?? 'this class'}"?`}
                confirmLabel="Remove"
                processing={deleting}
                onCancel={() => setDeleteItem(null)}
                onConfirm={handleDelete}
            />
        </AdminLayout>
    );
}
