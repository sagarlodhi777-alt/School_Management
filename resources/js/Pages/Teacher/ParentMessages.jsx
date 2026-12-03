import { useState } from 'react';
import { router } from '@inertiajs/react';
import TeacherLayout from '../../Layouts/TeacherLayout';
import { MessageSquare, Send } from 'lucide-react';

const STATUS_BADGES = {
    open: 'bg-amber-50 text-amber-700 border-amber-200',
    replied: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    closed: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function ParentMessages({ messages, filters }) {
    const [replyById, setReplyById] = useState({});
    const [sendingId, setSendingId] = useState(null);

    const rows = messages?.data || [];

    const handleFilter = (status) => {
        router.get('/teacher/parent-messages', status === 'all' ? {} : { status }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleReply = (e, id) => {
        e.preventDefault();
        const text = (replyById[id] || '').trim();
        if (!text) return;

        setSendingId(id);
        router.post(
            `/teacher/parent-messages/${id}/reply`,
            { reply: text },
            {
                preserveScroll: true,
                onSuccess: () =>
                    setReplyById((prev) => ({
                        ...prev,
                        [id]: '',
                    })),
                onFinish: () => setSendingId(null),
            }
        );
    };

    return (
        <TeacherLayout title="Parent Messages">
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Parent Messages</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Read and reply to messages sent by parents of your students.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {['all', 'open', 'replied', 'closed'].map((status) => {
                            const active = (filters?.status || 'all') === status;
                            return (
                                <button
                                    key={status}
                                    type="button"
                                    onClick={() => handleFilter(status)}
                                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition cursor-pointer ${
                                        active
                                            ? 'bg-slate-900 text-white shadow-sm'
                                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                                    }`}
                                >
                                    {status}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                    {rows.length === 0 ? (
                        <div className="p-12 text-center">
                            <MessageSquare className="mx-auto h-10 w-10 text-slate-300" />
                            <p className="mt-3 text-sm font-semibold text-slate-700">
                                No parent messages found
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                Messages from parents will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {rows.map((msg) => (
                                <div key={msg.id} className="p-5 sm:p-6 space-y-3">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h2 className="text-base font-bold text-slate-900">
                                                    {msg.subject}
                                                </h2>
                                                <span
                                                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                                                        STATUS_BADGES[msg.status] || STATUS_BADGES.open
                                                    }`}
                                                >
                                                    {msg.status}
                                                </span>
                                            </div>
                                            <p className="mt-1 text-xs text-slate-500">
                                                From{' '}
                                                <span className="font-semibold text-slate-700">
                                                    {msg.parent?.name || 'Parent'}
                                                </span>{' '}
                                                regarding{' '}
                                                <span className="font-semibold text-slate-700">
                                                    {msg.student?.name || 'Student'}
                                                </span>
                                                {msg.student?.admission_no
                                                    ? ` (${msg.student.admission_no})`
                                                    : ''}
                                            </p>
                                        </div>
                                    </div>

                                    <p className="rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700">
                                        {msg.message}
                                    </p>

                                    {msg.reply ? (
                                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-sm text-emerald-900">
                                            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                                                Your Reply
                                            </p>
                                            <p className="mt-1">{msg.reply}</p>
                                        </div>
                                    ) : (
                                        <form
                                            onSubmit={(e) => handleReply(e, msg.id)}
                                            className="flex flex-col sm:flex-row gap-2 pt-1"
                                        >
                                            <input
                                                type="text"
                                                required
                                                placeholder="Write your reply to the parent..."
                                                value={replyById[msg.id] || ''}
                                                onChange={(e) =>
                                                    setReplyById((prev) => ({
                                                        ...prev,
                                                        [msg.id]: e.target.value,
                                                    }))
                                                }
                                                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-800 focus:border-slate-400 focus:outline-none"
                                            />
                                            <button
                                                type="submit"
                                                disabled={sendingId === msg.id}
                                                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
                                            >
                                                <Send className="h-3.5 w-3.5" />
                                                Send Reply
                                            </button>
                                        </form>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </TeacherLayout>
    );
}

