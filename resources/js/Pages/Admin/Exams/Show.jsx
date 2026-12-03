import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Calendar, CheckCircle2, Plus, Trash2, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function ExamShow({ examination, classes = [], subjects = [], teachers = [] }) {
    const [open, setOpen] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        school_class_id: classes[0]?.id || '',
        section_id: classes[0]?.sections?.[0]?.id || '',
        subject_id: subjects[0]?.id || '',
        teacher_id: teachers[0]?.id || '',
        exam_date: examination.start_date || '',
        start_time: '09:00',
        end_time: '12:00',
        room_number: '',
        full_marks: 100,
        pass_marks: 33,
    });

    const sections = classes.find((c) => String(c.id) === String(data.school_class_id))?.sections || [];

    return (
        <AdminLayout
            title={examination.name}
            subtitle={`${examination.category?.name} · ${examination.academic_year?.name}`}
            headerBadge={<StatusBadge status={examination.results_published ? 'published' : examination.status} />}
            actions={
                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        href="/admin/exams"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back</span>
                    </Link>
                    <Button size="sm" icon={Plus} onClick={() => setOpen(true)}>
                        Add Schedule
                    </Button>
                    {!examination.results_published && (
                        <Button
                            size="sm"
                            variant="emerald"
                            icon={CheckCircle2}
                            onClick={() => router.post(`/admin/exams/${examination.id}/publish`)}
                        >
                            Publish Results
                        </Button>
                    )}
                </div>
            }
        >
            <DataTable
                columns={[
                    { key: 'date', label: 'Date' },
                    { key: 'class', label: 'Class & Subject' },
                    { key: 'teacher', label: 'Teacher' },
                    { key: 'marks', label: 'Marks (Pass/Full)' },
                    { key: 'status', label: 'Marks Status' },
                    { key: 'actions', label: 'Actions', className: 'text-right' },
                ]}
                isEmpty={!examination.schedules || examination.schedules.length === 0}
                emptyState={
                    <EmptyState
                        icon={Calendar}
                        title="No schedules added yet."
                        description="Add subject schedules and assign teachers to enable marks entry."
                    />
                }
            >
                {examination.schedules?.map((sch) => (
                    <tr key={sch.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white whitespace-nowrap">{sch.exam_date}</td>
                        <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300">
                            {sch.school_class?.name} ({sch.section?.name}) · {sch.subject?.name}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{sch.teacher?.name || '—'}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300 tabular-nums">
                            {sch.pass_marks} / {sch.full_marks}
                        </td>
                        <td className="px-5 py-3.5"><StatusBadge status={sch.marks_status} /></td>
                        <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-2">
                                {sch.marks_status === 'submitted' && (
                                    <Button
                                        size="sm"
                                        variant="emerald"
                                        onClick={() => router.post(`/admin/exams/${examination.id}/schedules/${sch.id}/approve`)}
                                    >
                                        Approve Marks
                                    </Button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => router.delete(`/admin/exams/${examination.id}/schedules/${sch.id}`)}
                                    aria-label="Delete schedule"
                                    className="rounded-lg border border-rose-200 dark:border-rose-500/30 p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </td>
                    </tr>
                ))}
            </DataTable>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-erp-fade-in">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setOpen(false)} />
                    <div className="relative z-10 w-full max-w-lg rounded-[20px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 animate-erp-fade-up">
                        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Add Exam Schedule</h3>
                            <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); post(`/admin/exams/${examination.id}/schedules`, { onSuccess: () => { reset('room_number'); setOpen(false); } }); }} className="mt-4 space-y-3.5">
                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Class" required error={errors.school_class_id}>
                                    <select value={data.school_class_id} onChange={(e) => setData({ ...data, school_class_id: e.target.value, section_id: '' })} className="erp-input">
                                        {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </FormField>
                                <FormField label="Section" required error={errors.section_id}>
                                    <select value={data.section_id} onChange={(e) => setData('section_id', e.target.value)} className="erp-input">
                                        <option value="">Section</option>
                                        {sections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </FormField>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Subject" required error={errors.subject_id}>
                                    <select value={data.subject_id} onChange={(e) => setData('subject_id', e.target.value)} className="erp-input">
                                        {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </FormField>
                                <FormField label="Teacher (optional)" error={errors.teacher_id}>
                                    <select value={data.teacher_id} onChange={(e) => setData('teacher_id', e.target.value)} className="erp-input">
                                        <option value="">Teacher (optional)</option>
                                        {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                                    </select>
                                </FormField>
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <FormField label="Exam Date" required error={errors.exam_date}>
                                    <input type="date" value={data.exam_date} onChange={(e) => setData('exam_date', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Full Marks" required error={errors.full_marks}>
                                    <input type="number" value={data.full_marks} onChange={(e) => setData('full_marks', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Pass Marks" required error={errors.pass_marks}>
                                    <input type="number" value={data.pass_marks} onChange={(e) => setData('pass_marks', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={processing}>Save Schedule</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
