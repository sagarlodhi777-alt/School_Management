import { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { Award, Eye, Plus, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function ExamsIndex({ examinations, academicYears = [], categories = [] }) {
    const [open, setOpen] = useState(false);
    const defaultYearId = academicYears.find((y) => y.is_current)?.id || academicYears[0]?.id || '';

    const { data, setData, post, processing, errors, reset } = useForm({
        academic_year_id: defaultYearId,
        exam_category_id: categories[0]?.id || '',
        name: '',
        start_date: '',
        end_date: '',
        description: '',
        status: 'scheduled',
    });

    return (
        <AdminLayout
            title="Examinations"
            subtitle="Create examinations, manage schedules, approve marks, and publish results"
            actions={
                <Button icon={Plus} onClick={() => setOpen(true)}>
                    Create Examination
                </Button>
            }
        >
            <DataTable
                columns={[
                    { key: 'name', label: 'Examination' },
                    { key: 'cat', label: 'Category / Year' },
                    { key: 'dates', label: 'Dates' },
                    { key: 'schedules', label: 'Schedules' },
                    { key: 'status', label: 'Status' },
                    { key: 'manage', label: 'Manage', className: 'text-right' },
                ]}
                isEmpty={examinations.data.length === 0}
                emptyState={
                    <EmptyState
                        icon={Award}
                        title="No examinations created yet."
                        description="Create an examination to schedule subjects, approve marks, and publish results."
                    />
                }
                paginationLinks={examinations.links}
                paginationMeta={examinations}
            >
                {examinations.data.map((exam) => (
                    <tr key={exam.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">{exam.name}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                            {exam.category?.name} · {exam.academic_year?.name}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {exam.start_date} – {exam.end_date}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300 tabular-nums">{exam.schedules_count}</td>
                        <td className="px-5 py-3.5"><StatusBadge status={exam.status} /></td>
                        <td className="px-5 py-3.5 text-right">
                            <Link
                                href={`/admin/exams/${exam.id}`}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                            >
                                <Eye className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                                <span>Schedules &amp; Results</span>
                            </Link>
                        </td>
                    </tr>
                ))}
            </DataTable>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-erp-fade-in">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setOpen(false)} />
                    <div className="relative z-10 w-full max-w-md rounded-[20px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 animate-erp-fade-up">
                        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Create Examination</h3>
                            <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); post('/admin/exams', { onSuccess: () => { reset(); setOpen(false); } }); }} className="mt-4 space-y-3.5">
                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Academic Year" required error={errors.academic_year_id}>
                                    <select value={data.academic_year_id} onChange={(e) => setData('academic_year_id', e.target.value)} className="erp-input">
                                        {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                                    </select>
                                </FormField>
                                <FormField label="Category" required error={errors.exam_category_id}>
                                    <select value={data.exam_category_id} onChange={(e) => setData('exam_category_id', e.target.value)} className="erp-input">
                                        <option value="">Category</option>
                                        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </FormField>
                            </div>
                            <FormField label="Exam Name" required error={errors.name}>
                                <input type="text" placeholder="e.g. Final Exam 2026" value={data.name} onChange={(e) => setData('name', e.target.value)} className="erp-input" />
                            </FormField>
                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Start Date" required error={errors.start_date}>
                                    <input type="date" value={data.start_date} onChange={(e) => setData('start_date', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="End Date" required error={errors.end_date}>
                                    <input type="date" value={data.end_date} onChange={(e) => setData('end_date', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={processing}>Create</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
