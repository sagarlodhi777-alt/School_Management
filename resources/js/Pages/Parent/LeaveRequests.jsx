import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { CalendarOff, Download, Plus, X, XCircle } from 'lucide-react';
import ParentLayout from '../../Layouts/ParentLayout';
import ChildSwitcher from '../../Components/Parent/ChildSwitcher';
import Button from '../../Components/UI/Button';
import DataTable from '../../Components/UI/DataTable';
import EmptyState from '../../Components/UI/EmptyState';
import FormField from '../../Components/UI/FormField';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function ParentLeaveRequests({ children = [], activeChild, leaveRequests }) {
    const [modalOpen, setModalOpen] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        student_id: activeChild?.id || children[0]?.id || '',
        leave_type: 'sick',
        start_date: new Date().toISOString().slice(0, 10),
        end_date: new Date().toISOString().slice(0, 10),
        reason: '',
        attachment: null,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/parent/leave-requests', {
            forceFormData: true,
            onSuccess: () => {
                reset('reason', 'attachment');
                setModalOpen(false);
            },
        });
    };

    const handleCancel = (id) => {
        router.post(`/parent/leave-requests/${id}/cancel`);
    };

    return (
        <ParentLayout
            title="Leave Requests"
            subtitle="Submit leave applications and track approval status"
            actions={
                children.length > 0 && (
                    <Button variant="gold" icon={Plus} onClick={() => setModalOpen(true)}>
                        Apply for Leave
                    </Button>
                )
            }
        >
            <ChildSwitcher childrenList={children} activeChild={activeChild} baseUrl="/parent/leave-requests" />

            <DataTable
                columns={[
                    { key: 'student', label: 'Student' },
                    { key: 'type', label: 'Leave Type' },
                    { key: 'dates', label: 'Dates' },
                    { key: 'reason', label: 'Reason & Remarks' },
                    { key: 'status', label: 'Status' },
                    { key: 'actions', label: 'Actions', className: 'text-right' },
                ]}
                isEmpty={leaveRequests.data.length === 0}
                emptyState={
                    <EmptyState
                        icon={CalendarOff}
                        accent="gold"
                        title="No leave requests submitted"
                        description="Submit a leave application when your child needs time off from school."
                        action={
                            children.length > 0 && (
                                <Button variant="gold" icon={Plus} onClick={() => setModalOpen(true)}>
                                    Apply for Leave
                                </Button>
                            )
                        }
                    />
                }
                paginationLinks={leaveRequests.links}
                paginationMeta={{ from: leaveRequests.from, to: leaveRequests.to, total: leaveRequests.total }}
            >
                {leaveRequests.data.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">{req.student?.name}</td>
                        <td className="px-4 py-3.5 capitalize text-slate-600 dark:text-slate-300">{req.leave_type}</td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                            {req.start_date} to {req.end_date}
                        </td>
                        <td className="px-4 py-3.5 max-w-xs">
                            <p className="text-slate-700 dark:text-slate-200 line-clamp-2">{req.reason}</p>
                            {req.reviewer_remarks && (
                                <p className="mt-1 text-xs text-amber-700 dark:text-amber-400">
                                    Remarks: {req.reviewer_remarks}
                                </p>
                            )}
                        </td>
                        <td className="px-4 py-3.5"><StatusBadge status={req.status} /></td>
                        <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-2">
                                {req.attachment_path && (
                                    <a
                                        href={`/parent/leave-requests/${req.id}/attachment`}
                                        className="rounded-lg border border-stone-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                                        title="Download attachment"
                                    >
                                        <Download className="h-4 w-4" />
                                    </a>
                                )}
                                {req.status === 'pending' && (
                                    <button
                                        type="button"
                                        onClick={() => handleCancel(req.id)}
                                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 dark:border-rose-900 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                                    >
                                        <XCircle className="h-3.5 w-3.5" />
                                        <span>Cancel</span>
                                    </button>
                                )}
                            </div>
                        </td>
                    </tr>
                ))}
            </DataTable>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setModalOpen(false)} />
                    <div className="relative z-10 w-full max-w-lg rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-stone-200 dark:border-slate-800">
                        <div className="flex items-center justify-between pb-4 border-b border-stone-100 dark:border-slate-800">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Submit Leave Application</h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField label="Select Child" required error={errors.student_id}>
                                    <select value={data.student_id} onChange={(e) => setData('student_id', e.target.value)} className="erp-input">
                                        {children.map((c) => (
                                            <option key={c.id} value={c.id}>{c.name} ({c.admission_no})</option>
                                        ))}
                                    </select>
                                </FormField>
                                <FormField label="Leave Type" required error={errors.leave_type}>
                                    <select value={data.leave_type} onChange={(e) => setData('leave_type', e.target.value)} className="erp-input">
                                        <option value="sick">Sick Leave</option>
                                        <option value="casual">Casual Leave</option>
                                        <option value="family">Family Leave</option>
                                        <option value="other">Other</option>
                                    </select>
                                </FormField>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField label="Start Date" required error={errors.start_date}>
                                    <input type="date" value={data.start_date} onChange={(e) => setData('start_date', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="End Date" required error={errors.end_date}>
                                    <input type="date" value={data.end_date} onChange={(e) => setData('end_date', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>

                            <FormField label="Reason" required error={errors.reason}>
                                <textarea rows={3} value={data.reason} onChange={(e) => setData('reason', e.target.value)} placeholder="Explain the reason for leave..." className="erp-input" />
                            </FormField>

                            <FormField label="Supporting Attachment (optional)" error={errors.attachment}>
                                <input
                                    type="file"
                                    onChange={(e) => setData('attachment', e.target.files[0])}
                                    className="w-full text-xs text-slate-600 dark:text-slate-300"
                                />
                            </FormField>

                            <div className="flex justify-end gap-2.5 pt-2">
                                <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
                                <Button type="submit" variant="gold" loading={processing}>Submit Request</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </ParentLayout>
    );
}
