import { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { BookOpen, Eye, Plus, X } from 'lucide-react';
import TeacherLayout from '../../../Layouts/TeacherLayout';
import Button from '../../../Components/UI/Button';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function TeacherHomeworkIndex({ homeworks, assignments }) {
    const [createOpen, setCreateOpen] = useState(false);

    const first = assignments[0];

    const { data, setData, post, processing, errors, reset } = useForm({
        academic_year_id: first?.academic_year_id || '',
        school_class_id: first?.school_class_id || '',
        section_id: first?.section_id || '',
        subject_id: first?.subject_id || '',
        title: '',
        description: '',
        assigned_date: new Date().toISOString().slice(0, 10),
        submission_date: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
        attachment: null,
        status: 'published',
    });

    const handleAssignmentChange = (idx) => {
        const item = assignments[idx];
        if (!item) return;
        setData({
            ...data,
            academic_year_id: item.academic_year_id,
            school_class_id: item.school_class_id,
            section_id: item.section_id,
            subject_id: item.subject_id,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/teacher/homework', {
            forceFormData: true,
            onSuccess: () => {
                reset('title', 'description', 'attachment');
                setCreateOpen(false);
            },
        });
    };

    return (
        <TeacherLayout
            title="Homework Management"
            subtitle="Create assignments and review student submissions"
            actions={
                assignments.length > 0 && (
                    <Button variant="violet" icon={Plus} onClick={() => setCreateOpen(true)}>
                        Assign Homework
                    </Button>
                )
            }
        >
            <DataTable
                columns={[
                    { key: 'title', label: 'Title' },
                    { key: 'class', label: 'Class & Subject' },
                    { key: 'due', label: 'Due Date' },
                    { key: 'submissions', label: 'Submissions' },
                    { key: 'status', label: 'Status' },
                    { key: 'review', label: 'Review', className: 'text-right' },
                ]}
                isEmpty={homeworks.data.length === 0}
                emptyState={
                    <EmptyState
                        icon={BookOpen}
                        accent="violet"
                        title="No homework assigned yet"
                        description="Create your first homework assignment for your assigned classes."
                        action={
                            assignments.length > 0 && (
                                <Button variant="violet" icon={Plus} onClick={() => setCreateOpen(true)}>
                                    Assign Homework
                                </Button>
                            )
                        }
                    />
                }
                paginationLinks={homeworks.links}
                paginationMeta={{ from: homeworks.from, to: homeworks.to, total: homeworks.total }}
            >
                {homeworks.data.map((hw) => (
                    <tr key={hw.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">{hw.title}</td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                            {hw.school_class?.name} ({hw.section?.name}) · {hw.subject?.name}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{hw.submission_date}</td>
                        <td className="px-4 py-3.5 font-semibold text-violet-700 dark:text-violet-400">{hw.submissions_count}</td>
                        <td className="px-4 py-3.5"><StatusBadge status={hw.status} /></td>
                        <td className="px-4 py-3.5 text-right">
                            <Link
                                href={`/teacher/homework/${hw.id}`}
                                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-violet-50 dark:hover:bg-violet-950/50 hover:text-violet-700 dark:hover:text-violet-400 transition-colors"
                            >
                                <Eye className="h-3.5 w-3.5" />
                                <span>Submissions</span>
                            </Link>
                        </td>
                    </tr>
                ))}
            </DataTable>

            {createOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setCreateOpen(false)} />
                    <div className="relative z-10 w-full max-w-lg rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Create Homework</h3>
                            <button type="button" onClick={() => setCreateOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                            <FormField label="Assigned Class & Subject" required>
                                <select onChange={(e) => handleAssignmentChange(Number(e.target.value))} className="erp-input">
                                    {assignments.map((a, idx) => (
                                        <option key={a.id} value={idx}>
                                            {a.school_class?.name} - {a.section?.name} · {a.subject?.name} ({a.academic_year?.name})
                                        </option>
                                    ))}
                                </select>
                            </FormField>
                            <FormField label="Title" required error={errors.title}>
                                <input type="text" value={data.title} onChange={(e) => setData('title', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="Instructions / Description" required error={errors.description}>
                                <textarea rows={3} value={data.description} onChange={(e) => setData('description', e.target.value)} className="erp-input" />
                            </FormField>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField label="Assigned Date" required>
                                    <input type="date" value={data.assigned_date} onChange={(e) => setData('assigned_date', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Submission Date" required error={errors.submission_date}>
                                    <input type="date" value={data.submission_date} onChange={(e) => setData('submission_date', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>
                            <FormField label="Attachment (optional)">
                                <input type="file" onChange={(e) => setData('attachment', e.target.files[0])} className="w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-violet-50 dark:file:bg-violet-950/50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-violet-700 dark:file:text-violet-300" />
                            </FormField>
                            <div className="flex justify-end gap-2.5 pt-2">
                                <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
                                <Button type="submit" variant="violet" loading={processing}>Publish Homework</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </TeacherLayout>
    );
}
