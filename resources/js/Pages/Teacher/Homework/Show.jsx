import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Download, Trash2 } from 'lucide-react';
import TeacherLayout from '../../../Layouts/TeacherLayout';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function TeacherHomeworkShow({ homework }) {
    const [reviewing, setReviewing] = useState(null);
    const { data, setData, post, processing } = useForm({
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

    return (
        <TeacherLayout
            title={homework.title}
            subtitle={`${homework.school_class?.name} (${homework.section?.name}) · ${homework.subject?.name} · Due: ${homework.submission_date}`}
            actions={
                <div className="flex items-center gap-2">
                    <Link href="/teacher/homework" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700">
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back</span>
                    </Link>
                    <button type="button" onClick={() => router.delete(`/teacher/homework/${homework.id}`)} className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                    </button>
                </div>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <p className="text-sm text-slate-700 whitespace-pre-line">{homework.description}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200">
                    <h2 className="text-sm font-bold text-slate-900">Student Submissions ({homework.submissions?.length || 0})</h2>
                </div>
                <div className="divide-y divide-slate-100">
                    {homework.submissions?.length === 0 ? (
                        <p className="p-8 text-center text-sm text-slate-500">No submissions received yet.</p>
                    ) : (
                        homework.submissions.map((sub) => (
                            <div key={sub.id} className="p-5 flex flex-wrap items-start justify-between gap-4">
                                <div className="space-y-1 max-w-2xl">
                                    <div className="flex items-center gap-2">
                                        <p className="font-semibold text-slate-900">{sub.student?.name}</p>
                                        <StatusBadge status={sub.status} />
                                    </div>
                                    <p className="text-xs text-slate-500">Admission: {sub.student?.admission_no}</p>
                                    {sub.submission_text && <p className="text-sm text-slate-700 mt-2">{sub.submission_text}</p>}
                                    {sub.teacher_remarks && (
                                        <p className="text-xs text-purple-800 bg-purple-50 rounded-lg px-2.5 py-1.5 mt-2">
                                            Remarks: {sub.teacher_remarks} {sub.marks !== null ? `· Marks: ${sub.marks}` : ''}
                                        </p>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    {sub.attachment_path && (
                                        <a href={`/teacher/homework/${homework.id}/submissions/${sub.id}/download`} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700">
                                            <Download className="h-3.5 w-3.5" />
                                            <span>File</span>
                                        </a>
                                    )}
                                    <button type="button" onClick={() => openReview(sub)} className="rounded-lg bg-[#2e1065] px-3 py-1.5 text-xs font-semibold text-white">
                                        Review
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {reviewing && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setReviewing(null)} />
                    <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <h3 className="text-base font-bold text-slate-900">Review Submission — {reviewing.student?.name}</h3>
                        <form onSubmit={submitReview} className="mt-4 space-y-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Marks (optional)</label>
                                <input type="number" step="0.5" value={data.marks} onChange={(e) => setData('marks', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Remarks</label>
                                <textarea rows={2} value={data.teacher_remarks} onChange={(e) => setData('teacher_remarks', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setReviewing(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
                                <button type="submit" disabled={processing} className="rounded-xl bg-[#2e1065] px-4 py-2 text-xs font-semibold text-white">Save Review</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </TeacherLayout>
    );
}

