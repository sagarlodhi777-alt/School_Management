import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Download, FileText, Trash2 } from 'lucide-react';
import TeacherLayout from '../../../Layouts/TeacherLayout';
import Button from '../../../Components/UI/Button';
import Card, { CardHeader } from '../../../Components/UI/Card';
import ConfirmModal from '../../../Components/UI/ConfirmModal';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function TeacherHomeworkShow({ homework }) {
    const [reviewing, setReviewing] = useState(null);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        teacher_remarks: '',
        marks: '',
    });

    const openReview = (sub) => {
        setReviewing(sub);
        setData({
            teacher_remarks: sub.teacher_remarks || '',
            marks: sub.marks ?? '',
        });
    };

    const submitReview = (e) => {
        e.preventDefault();
        if (!reviewing) return;
        post(`/teacher/homework/${homework.id}/submissions/${reviewing.id}/review`, {
            onSuccess: () => setReviewing(null),
        });
    };

    const handleDelete = () => {
        setDeleting(true);
        router.delete(`/teacher/homework/${homework.id}`, {
            onFinish: () => {
                setDeleting(false);
                setConfirmDelete(false);
            },
        });
    };

    return (
        <TeacherLayout
            title={homework.title}
            subtitle={`${homework.school_class?.name} (${homework.section?.name}) · ${homework.subject?.name} · Due: ${homework.submission_date}`}
            actions={
                <div className="flex items-center gap-2">
                    <Link
                        href="/teacher/homework"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back</span>
                    </Link>
                    <Button variant="danger" size="sm" icon={Trash2} onClick={() => setConfirmDelete(true)}>
                        Delete
                    </Button>
                </div>
            }
        >
            <Card padding="p-6">
                <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">{homework.description}</p>
            </Card>

            <Card>
                <div className="p-5 border-b border-slate-100 dark:border-slate-800">
                    <CardHeader
                        icon={FileText}
                        iconClassName="bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-400 border-violet-100 dark:border-violet-900"
                        title={`Student Submissions (${homework.submissions?.length || 0})`}
                        subtitle="Review submitted work, download files, and record remarks"
                    />
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {homework.submissions?.length === 0 ? (
                        <EmptyState
                            icon={FileText}
                            accent="violet"
                            title="No submissions received yet"
                            description="Student submissions will appear here once students upload their work."
                        />
                    ) : (
                        homework.submissions.map((sub) => (
                            <div key={sub.id} className="p-5 flex flex-wrap items-start justify-between gap-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                                <div className="space-y-1 max-w-2xl">
                                    <div className="flex items-center gap-2">
                                        <p className="font-semibold text-slate-900 dark:text-white">{sub.student?.name}</p>
                                        <StatusBadge status={sub.status} />
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">Admission: {sub.student?.admission_no}</p>
                                    {sub.submission_text && <p className="text-sm text-slate-700 dark:text-slate-300 mt-2">{sub.submission_text}</p>}
                                    {sub.teacher_remarks && (
                                        <p className="text-xs text-violet-800 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/50 border border-violet-100 dark:border-violet-900 rounded-lg px-2.5 py-1.5 mt-2">
                                            Remarks: {sub.teacher_remarks} {sub.marks !== null ? `· Marks: ${sub.marks}` : ''}
                                        </p>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    {sub.attachment_path && (
                                        <a
                                            href={`/teacher/homework/${homework.id}/submissions/${sub.id}/download`}
                                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                                        >
                                            <Download className="h-3.5 w-3.5" />
                                            <span>File</span>
                                        </a>
                                    )}
                                    <Button variant="violet" size="sm" onClick={() => openReview(sub)}>
                                        Review
                                    </Button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </Card>

            {reviewing && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setReviewing(null)} />
                    <div className="relative z-10 w-full max-w-md rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">Review Submission — {reviewing.student?.name}</h3>
                        <form onSubmit={submitReview} className="mt-4 space-y-4">
                            <FormField label="Marks (optional)" error={errors.marks}>
                                <input type="number" step="0.5" value={data.marks} onChange={(e) => setData('marks', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="Remarks" error={errors.teacher_remarks}>
                                <textarea rows={2} value={data.teacher_remarks} onChange={(e) => setData('teacher_remarks', e.target.value)} className="erp-input" />
                            </FormField>
                            <div className="flex justify-end gap-2 pt-2">
                                <Button variant="secondary" onClick={() => setReviewing(null)}>Cancel</Button>
                                <Button type="submit" variant="violet" loading={processing}>Save Review</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={confirmDelete}
                title="Delete Homework"
                message={`Are you sure you want to delete "${homework.title}" and all its submissions?`}
                confirmLabel="Delete"
                processing={deleting}
                onCancel={() => setConfirmDelete(false)}
                onConfirm={handleDelete}
            />
        </TeacherLayout>
    );
}
