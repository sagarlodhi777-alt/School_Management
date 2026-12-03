import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { CalendarRange, CheckCircle2, Plus, X, XCircle } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function StaffLeaves({ applications, leaveTypes = [], staffMembers = [], departments = [], filters }) {
    const [statusFilter, setStatusFilter] = useState(filters?.status || '');
    const [deptFilter, setDeptFilter] = useState(filters?.department_id || '');
    const [applyOpen, setApplyOpen] = useState(false);
    const [typeOpen, setTypeOpen] = useState(false);

    const applyForm = useForm({
        staff_id: staffMembers[0]?.id || '',
        leave_type_id: leaveTypes[0]?.id || '',
        start_date: new Date().toISOString().slice(0, 10),
        end_date: new Date().toISOString().slice(0, 10),
        reason: '',
    });

    const typeForm = useForm({
        name: '',
        code: '',
        max_days_per_year: 12,
        is_paid: true,
    });

    const applyFilters = (nextStatus = statusFilter, nextDept = deptFilter) => {
        router.get('/admin/staff/leaves', {
            status: nextStatus || undefined,
            department_id: nextDept || undefined,
        }, { preserveState: true, replace: true });
    };

    return (
        <AdminLayout
            title="Staff Leave Management"
            subtitle="Manage leave types, staff leave applications, and attendance-synced approvals"
            actions={
                <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" onClick={() => setTypeOpen(true)}>Leave Types</Button>
                    <Button icon={Plus} onClick={() => setApplyOpen(true)}>Apply Leave</Button>
                </div>
            }
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-3">
                <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); applyFilters(e.target.value, deptFilter); }} className="erp-input w-44">
                    <option value="">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                </select>
                <select value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); applyFilters(statusFilter, e.target.value); }} className="erp-input w-52">
                    <option value="">All Departments</option>
                    {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
            </div>

            <DataTable
                columns={[
                    { key: 'staff', label: 'Staff Member' },
                    { key: 'type', label: 'Leave Type' },
                    { key: 'dates', label: 'Dates & Days' },
                    { key: 'reason', label: 'Reason' },
                    { key: 'status', label: 'Status' },
                    { key: 'actions', label: 'Review', className: 'text-right' },
                ]}
                isEmpty={applications.data.length === 0}
                emptyState={<EmptyState icon={CalendarRange} title="No leave applications" description="Staff leave requests will appear here for approval." />}
                paginationLinks={applications.links}
                paginationMeta={{ from: applications.from, to: applications.to, total: applications.total }}
            >
                {applications.data.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3.5">
                            <p className="font-semibold text-slate-900 dark:text-white">{app.staff?.full_name}</p>
                            <p className="text-xs text-slate-500">{app.staff?.employee_id} · {app.staff?.department?.name || '—'}</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">{app.leave_type?.name}</span>
                            <span className="block text-slate-500">{app.leave_type?.is_paid ? 'Paid' : 'Unpaid'}</span>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                            {app.start_date} → {app.end_date} ({app.total_days}d)
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300 max-w-xs">{app.reason}</td>
                        <td className="px-4 py-3.5"><StatusBadge status={app.status} /></td>
                        <td className="px-4 py-3.5 text-right">
                            {app.status === 'pending' && (
                                <div className="inline-flex items-center gap-1.5">
                                    <Button
                                        size="sm"
                                        variant="emerald"
                                        icon={CheckCircle2}
                                        onClick={() => router.post(`/admin/staff/leaves/${app.id}/approve`)}
                                    >
                                        Approve
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="danger"
                                        icon={XCircle}
                                        onClick={() => router.post(`/admin/staff/leaves/${app.id}/reject`)}
                                    >
                                        Reject
                                    </Button>
                                </div>
                            )}
                        </td>
                    </tr>
                ))}
            </DataTable>

            {applyOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-md rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Apply Staff Leave</h3>
                            <button type="button" onClick={() => setApplyOpen(false)}><X className="h-4 w-4 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); applyForm.post('/admin/staff/leaves', { onSuccess: () => { applyForm.reset('reason'); setApplyOpen(false); } }); }} className="mt-4 space-y-4">
                            <FormField label="Staff Member" required>
                                <select value={applyForm.data.staff_id} onChange={(e) => applyForm.setData('staff_id', e.target.value)} className="erp-input">
                                    {staffMembers.map((s) => <option key={s.id} value={s.id}>{s.full_name} ({s.employee_id})</option>)}
                                </select>
                            </FormField>
                            <FormField label="Leave Type" required>
                                <select value={applyForm.data.leave_type_id} onChange={(e) => applyForm.setData('leave_type_id', e.target.value)} className="erp-input">
                                    {leaveTypes.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.is_paid ? 'Paid' : 'Unpaid'})</option>)}
                                </select>
                            </FormField>
                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Start Date" required error={applyForm.errors.start_date}>
                                    <input type="date" value={applyForm.data.start_date} onChange={(e) => applyForm.setData('start_date', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="End Date" required>
                                    <input type="date" value={applyForm.data.end_date} onChange={(e) => applyForm.setData('end_date', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>
                            <FormField label="Reason" required error={applyForm.errors.reason}>
                                <textarea rows={2} value={applyForm.data.reason} onChange={(e) => applyForm.setData('reason', e.target.value)} className="erp-input" />
                            </FormField>
                            <div className="flex justify-end gap-2">
                                <Button variant="secondary" onClick={() => setApplyOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={applyForm.processing}>Submit</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {typeOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-lg rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Leave Types</h3>
                            <button type="button" onClick={() => setTypeOpen(false)}><X className="h-4 w-4 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); typeForm.post('/admin/staff/leave-types', { onSuccess: () => typeForm.reset() }); }} className="grid grid-cols-4 gap-2 items-center">
                            <input type="text" placeholder="Name" value={typeForm.data.name} onChange={(e) => typeForm.setData('name', e.target.value)} className="erp-input" />
                            <input type="text" placeholder="Code" value={typeForm.data.code} onChange={(e) => typeForm.setData('code', e.target.value)} className="erp-input" />
                            <label className="text-xs flex items-center gap-1">
                                <input type="checkbox" checked={typeForm.data.is_paid} onChange={(e) => typeForm.setData('is_paid', e.target.checked)} />
                                Paid
                            </label>
                            <Button type="submit" loading={typeForm.processing}>Add</Button>
                        </form>
                        <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                            {leaveTypes.map((lt) => (
                                <div key={lt.id} className="py-2 flex justify-between">
                                    <span>{lt.name} ({lt.code})</span>
                                    <span className="text-xs text-slate-500">{lt.is_paid ? 'Paid' : 'Unpaid'} · {lt.max_days_per_year}d/yr</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
