import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Calendar, CheckCircle2, Download, FileText, XCircle } from 'lucide-react';

const STATUS_BADGES = {
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    rejected: 'bg-rose-50 text-rose-700 border-rose-200',
    cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function LeaveRequestsReviewList({
    leaveRequests,
    filters,
    baseUrl,
    attachmentBaseUrl,
}) {
    const [remarksById, setRemarksById] = useState({});
    const [submittingId, setSubmittingId] = useState(null);

    const rows = leaveRequests?.data || [];

    const handleFilterChange = (status) => {
        router.get(baseUrl, status === 'all' ? {} : { status }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleReview = (id, status) => {
        setSubmittingId(id);
        router.post(
            `${baseUrl}/${id}/review`,
            {
                status,
                reviewer_remarks: remarksById[id] || '',
            },
            {
                preserveScroll: true,
                onFinish: () => setSubmittingId(null),
            }
        );
    };

    return (
        <div className="space-y-6">
            {/* Header & Status Filter */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Student Leave Requests</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Review leave applications submitted by parents for students.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {['all', 'pending', 'approved', 'rejected', 'cancelled'].map((status) => {
                        const active = (filters?.status || 'all') === status;
                        return (
                            <button
                                key={status}
                                type="button"
                                onClick={() => handleFilterChange(status)}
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

            {/* Leave Requests List */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                {rows.length === 0 ? (
                    <div className="p-12 text-center">
                        <FileText className="mx-auto h-10 w-10 text-slate-300" />
                        <p className="mt-3 text-sm font-semibold text-slate-700">
                            No student leave requests found
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            Leave applications submitted by parents will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {rows.map((req) => (
                            <div key={req.id} className="p-5 sm:p-6 space-y-4">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div className="space-y-1">
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <span className="text-base font-bold text-slate-900">
                                                {req.student?.name || 'Student'}
                                            </span>
                                            {req.student?.admission_no && (
                                                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                                                    {req.student.admission_no}
                                                </span>
                                            )}
                                            <span
                                                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                                                    STATUS_BADGES[req.status] || STATUS_BADGES.pending
                                                }`}
                                            >
                                                {req.status}
                                            </span>
                                            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium capitalize text-indigo-700">
                                                {req.leave_type}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-500">
                                            Submitted by Parent:{' '}
                                            <span className="font-semibold text-slate-700">
                                                {req.parent?.name || 'Parent'}
                                            </span>
                                            {req.parent?.phone ? ` (${req.parent.phone})` : ''}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                                        <Calendar className="h-4 w-4 text-slate-400" />
                                        <span>
                                            {req.start_date} to {req.end_date}
                                        </span>
                                    </div>
                                </div>

                                <p className="rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700">
                                    {req.reason}
                                </p>

                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                                        {req.attachment_path && (
                                            <a
                                                href={`${attachmentBaseUrl}/${req.id}/attachment`}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
                                            >
                                                <Download className="h-3.5 w-3.5" />
                                                <span>{req.attachment_name || 'Attachment'}</span>
                                            </a>
                                        )}
                                        {req.reviewer_remarks && (
                                            <span>
                                                Remarks:{' '}
                                                <strong className="text-slate-700">
                                                    {req.reviewer_remarks}
                                                </strong>
                                            </span>
                                        )}
                                    </div>

                                    {req.status === 'pending' && (
                                        <div className="flex flex-wrap items-center gap-2">
                                            <input
                                                type="text"
                                                placeholder="Optional remarks..."
                                                value={remarksById[req.id] || ''}
                                                onChange={(e) =>
                                                    setRemarksById((prev) => ({
                                                        ...prev,
                                                        [req.id]: e.target.value,
                                                    }))
                                                }
                                                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:border-slate-400 focus:outline-none"
                                            />
                                            <button
                                                type="button"
                                                disabled={submittingId === req.id}
                                                onClick={() => handleReview(req.id, 'approved')}
                                                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                                            >
                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                Approve
                                            </button>
                                            <button
                                                type="button"
                                                disabled={submittingId === req.id}
                                                onClick={() => handleReview(req.id, 'rejected')}
                                                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
                                            >
                                                <XCircle className="h-3.5 w-3.5" />
                                                Reject
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

