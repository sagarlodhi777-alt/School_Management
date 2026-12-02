import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { Download, Send, X } from 'lucide-react';
import StudentLayout from '../../Layouts/StudentLayout';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function StudentHomework({ homeworks, enrolled }) {
    const [activeHw, setActiveHw] = useState(null);
    const { data, setData, post, processing, errors, reset } = useForm({
        submission_text: '',
        attachment: null,
    });

    const openSubmit = (hw) => {
        setActiveHw(hw);
        const existing = hw.submissions?.[0];
        setData({
            submission_text: existing?.submission_text || '',
            attachment: null,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!activeHw) return;
        post(`/student/homework/${activeHw.id}/submit`, {
            forceFormData: true,
            onSuccess: () => {
                reset();
                setActiveHw(null);
            },
        });
    };

    return (
        <StudentLayout title="My Homework" subtitle="View assigned coursework, download attachments, and submit your work">
            {!enrolled ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                    You are not currently enrolled in a class/section.
                </div>
            ) : homeworks.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                    No homework assigned to your class yet.
                </div>
            ) : (
                <div className="space-y-4">
                    {homeworks.map((hw) => {
                        const sub = hw.submissions?.[0];
                        return (
                            <div key={hw.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                                                {hw.subject?.name}
                                            </span>
                                            <span className="text-xs text-slate-500">Due: {hw.submission_date}</span>
                                        </div>
                                        <h3 className="mt-2 text-lg font-bold text-slate-900">{hw.title}</h3>
                                        <p className="mt-1 text-sm text-slate-600 whitespace-pre-line">{hw.description}</p>
                                        <p className="mt-2 text-xs text-slate-400">Assigned by {hw.teacher?.name || 'Teacher'} on {hw.assigned_date}</p>
                                    </div>

                                    <div className="flex flex-col items-end gap-2">
                                        {sub ? <StatusBadge status={sub.status} /> : <StatusBadge status="pending" />}
                                        <div className="flex items-center gap-2">
                                            {hw.attachment_path && (
                                                <a href={`/student/homework/${hw.id}/attachment`} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                                    <Download className="h-3.5 w-3.5" />
                                                    <span>Attachment</span>
                                                </a>
                                            )}
                                            <button type="button" onClick={() => openSubmit(hw)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#064e3b] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800">
                                                <Send className="h-3.5 w-3.5" />
                                                <span>{sub ? 'Update Submission' : 'Submit Work'}</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {sub?.teacher_remarks && (
                                    <div className="mt-4 rounded-xl bg-emerald-50/70 border border-emerald-200 px-4 py-2.5 text-xs text-emerald-900">
                                        <span className="font-semibold">Teacher Feedback:</span> {sub.teacher_remarks}{' '}
                                        {sub.marks !== null && <span className="font-bold">· Marks: {sub.marks}</span>}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {activeHw && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setActiveHw(null)} />
                    <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <h3 className="text-base font-bold text-slate-900">Submit: {activeHw.title}</h3>
                            <button type="button" onClick={() => setActiveHw(null)}><X className="h-5 w-5 text-slate-400" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Answer / Notes</label>
                                <textarea rows={4} value={data.submission_text} onChange={(e) => setData('submission_text', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                {errors.submission_text && <p className="mt-1 text-xs text-rose-600">{errors.submission_text}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Attachment (optional)</label>
                                <input type="file" onChange={(e) => setData('attachment', e.target.files[0])} className="w-full text-xs text-slate-600" />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setActiveHw(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
                                <button type="submit" disabled={processing} className="rounded-xl bg-[#064e3b] px-4 py-2 text-xs font-semibold text-white">Submit</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </StudentLayout>
    );
}

