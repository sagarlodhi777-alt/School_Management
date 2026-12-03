import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { BookOpen, Calendar, Download, MessageSquare, Paperclip, Send, User, X } from 'lucide-react';
import StudentLayout from '../../Layouts/StudentLayout';
import StatusBadge from '../../Components/UI/StatusBadge';
import StudentEmptyState from '../../Components/Student/StudentEmptyState';

export default function StudentHomework({ homeworks = [], enrolled }) {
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
        <StudentLayout
            title="My Homework"
            subtitle="View assigned coursework, download attachments, and submit your work"
        >
            {!enrolled ? (
                <StudentEmptyState
                    icon={BookOpen}
                    title="You are not currently enrolled in a class/section."
                    description="Once enrolled, your class homework assignments and submission options will appear here."
                />
            ) : homeworks.length === 0 ? (
                <StudentEmptyState
                    icon={BookOpen}
                    title="No homework assigned to your class yet."
                    description="New coursework and teacher assignments will be listed here when published."
                />
            ) : (
                <div className="space-y-4">
                    {homeworks.map((hw, index) => {
                        const sub = hw.submissions?.[0];
                        return (
                            <article
                                key={hw.id}
                                style={{ animationDelay: `${index * 45}ms` }}
                                className="rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] hover:border-[#D4AF37]/50 transition-all duration-200 animate-erp-fade-up"
                            >
                                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="inline-flex items-center rounded-lg border border-[#D4AF37]/35 bg-amber-50/80 px-2.5 py-0.5 text-xs font-semibold text-[#A67C00]">
                                                {hw.subject?.name}
                                            </span>
                                            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6B7280] dark:text-slate-400">
                                                <Calendar className="h-3.5 w-3.5 text-[#D4AF37]" />
                                                Due: <strong className="text-[#1F2937] dark:text-white">{hw.submission_date}</strong>
                                            </span>
                                        </div>

                                        <h3 className="mt-2.5 text-lg font-bold text-[#1F2937] dark:text-white">
                                            {hw.title}
                                        </h3>
                                        <p className="mt-1.5 text-sm text-[#6B7280] dark:text-slate-400 whitespace-pre-line leading-relaxed">
                                            {hw.description}
                                        </p>
                                        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-400">
                                            <User className="h-3.5 w-3.5" />
                                            <span>
                                                Assigned by {hw.teacher?.name || 'Teacher'} on {hw.assigned_date}
                                            </span>
                                        </p>
                                    </div>

                                    <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-start gap-2.5 shrink-0">
                                        {sub ? (
                                            <StatusBadge status={sub.status} />
                                        ) : (
                                            <StatusBadge status="pending" />
                                        )}

                                        <div className="flex flex-wrap items-center gap-2">
                                            {hw.attachment_path && (
                                                <a
                                                    href={`/student/homework/${hw.id}/attachment`}
                                                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-[#1F2937] dark:text-white hover:bg-stone-50 dark:bg-slate-800/60 hover:border-stone-300 transition-colors"
                                                >
                                                    <Download className="h-3.5 w-3.5 text-[#6B7280] dark:text-slate-400" />
                                                    <span>Attachment</span>
                                                </a>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => openSubmit(hw)}
                                                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-[#111827] dark:text-white shadow-sm shadow-amber-500/20 hover:brightness-95 transition-all cursor-pointer"
                                                style={{
                                                    background:
                                                        'linear-gradient(135deg, #D4AF37 0%, #F5C451 100%)',
                                                }}
                                            >
                                                <Send className="h-3.5 w-3.5" />
                                                <span>{sub ? 'Update Submission' : 'Submit Work'}</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {sub?.teacher_remarks && (
                                    <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-900">
                                        <MessageSquare className="h-4 w-4 mt-0.5 shrink-0 text-[#10B981]" />
                                        <div>
                                            <span className="font-bold">Teacher Feedback:</span>{' '}
                                            {sub.teacher_remarks}{' '}
                                            {sub.marks !== null && (
                                                <span className="ml-1 inline-flex items-center rounded-md bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">
                                                    Marks: {sub.marks}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </article>
                        );
                    })}
                </div>
            )}

            {/* Homework Submission Modal */}
            {activeHw && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-erp-fade-in">
                    <div
                        className="fixed inset-0 bg-[#111827]/65 backdrop-blur-xs"
                        onClick={() => setActiveHw(null)}
                    />
                    <div className="relative z-10 w-full max-w-md rounded-[20px] border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl animate-erp-fade-up">
                        <div className="flex items-center justify-between pb-3.5 border-b border-stone-100 dark:border-slate-800">
                            <div className="min-w-0 pr-2">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-[#A67C00]">
                                    Homework Submission
                                </p>
                                <h3 className="text-base font-bold text-[#1F2937] dark:text-white truncate">
                                    {activeHw.title}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setActiveHw(null)}
                                aria-label="Close modal"
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-stone-100 hover:text-[#1F2937] dark:text-white transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                            <div>
                                <label
                                    htmlFor="hw-submission-text"
                                    className="block text-xs font-semibold text-[#1F2937] dark:text-white mb-1.5"
                                >
                                    Answer / Notes
                                </label>
                                <textarea
                                    id="hw-submission-text"
                                    rows={4}
                                    value={data.submission_text}
                                    onChange={(e) => setData('submission_text', e.target.value)}
                                    placeholder="Write your homework answer or notes here..."
                                    className="w-full rounded-xl border border-stone-200 bg-[#F8F7F2]/50 px-3.5 py-2.5 text-sm text-[#1F2937] dark:text-white placeholder:text-slate-400 focus:border-[#D4AF37] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20 transition-all"
                                />
                                {errors.submission_text && (
                                    <p className="mt-1.5 text-xs font-medium text-[#E11D48]">
                                        {errors.submission_text}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="hw-attachment"
                                    className="block text-xs font-semibold text-[#1F2937] dark:text-white mb-1.5"
                                >
                                    Attachment (optional)
                                </label>
                                <label
                                    htmlFor="hw-attachment"
                                    className="flex items-center gap-2.5 rounded-xl border border-dashed border-stone-300 bg-[#F8F7F2]/60 px-3.5 py-2.5 text-xs text-[#6B7280] dark:text-slate-400 hover:border-[#D4AF37] cursor-pointer transition-colors"
                                >
                                    <Paperclip className="h-4 w-4 text-[#D4AF37] shrink-0" />
                                    <span className="truncate">
                                        {data.attachment ? data.attachment.name : 'Choose a file to attach...'}
                                    </span>
                                    <input
                                        id="hw-attachment"
                                        type="file"
                                        onChange={(e) => setData('attachment', e.target.files[0])}
                                        className="sr-only"
                                    />
                                </label>
                                {errors.attachment && (
                                    <p className="mt-1.5 text-xs font-medium text-[#E11D48]">
                                        {errors.attachment}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2.5 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setActiveHw(null)}
                                    className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-[#6B7280] dark:text-slate-400 hover:bg-stone-50 dark:bg-slate-800/60 hover:text-[#1F2937] dark:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-[#111827] dark:text-white shadow-sm shadow-amber-500/20 hover:brightness-95 disabled:opacity-60 transition-all cursor-pointer"
                                    style={{
                                        background: 'linear-gradient(135deg, #D4AF37 0%, #F5C451 100%)',
                                    }}
                                >
                                    <Send className="h-3.5 w-3.5" />
                                    <span>{processing ? 'Submitting...' : 'Submit'}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </StudentLayout>
    );
}
