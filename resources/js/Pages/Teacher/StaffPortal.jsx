import { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { Briefcase, Plus, Printer, X } from 'lucide-react';
import TeacherLayout from '../../Layouts/TeacherLayout';
import Button from '../../Components/UI/Button';
import Card, { CardHeader } from '../../Components/UI/Card';
import EmptyState from '../../Components/UI/EmptyState';
import FormField from '../../Components/UI/FormField';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function TeacherStaffPortal({ staff, leaveTypes = [] }) {
    const [leaveOpen, setLeaveOpen] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        leave_type_id: leaveTypes[0]?.id || '',
        start_date: new Date().toISOString().slice(0, 10),
        end_date: new Date().toISOString().slice(0, 10),
        reason: '',
    });

    return (
        <TeacherLayout
            title="My HR & Payslips"
            subtitle="View your staff profile, attendance, leave history, and salary slips"
            actions={
                staff && leaveTypes.length > 0 && (
                    <Button variant="violet" icon={Plus} onClick={() => setLeaveOpen(true)}>Apply Leave</Button>
                )
            }
        >
            {!staff ? (
                <Card>
                    <EmptyState icon={Briefcase} accent="violet" title="No HR profile linked yet" description="Contact the school administrator to link your teacher account to a Staff HR profile." />
                </Card>
            ) : (
                <div className="space-y-6">
                    <Card padding="p-6">
                        <CardHeader title={staff.full_name} subtitle={`${staff.employee_id} · ${staff.department?.name || '—'} · ${staff.designation?.name || '—'}`} action={<StatusBadge status={staff.status} />} />
                    </Card>

                    <div className="grid lg:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader title="My Leave History" />
                            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                {staff.leave_applications?.length === 0 ? (
                                    <p className="p-6 text-sm text-slate-500 text-center">No leave applications yet.</p>
                                ) : (
                                    staff.leave_applications.map((l) => (
                                        <div key={l.id} className="px-5 py-3 flex items-center justify-between text-sm">
                                            <div>
                                                <p className="font-semibold text-slate-900 dark:text-white">{l.leave_type?.name} ({l.total_days}d)</p>
                                                <p className="text-xs text-slate-500">{l.start_date} to {l.end_date}</p>
                                            </div>
                                            <StatusBadge status={l.status} />
                                        </div>
                                    ))
                                )}
                            </div>
                        </Card>

                        <Card>
                            <CardHeader title="My Salary Slips" />
                            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                {staff.payroll_records?.length === 0 ? (
                                    <p className="p-6 text-sm text-slate-500 text-center">No finalized salary slips yet.</p>
                                ) : (
                                    staff.payroll_records.map((p) => (
                                        <div key={p.id} className="px-5 py-3 flex items-center justify-between text-sm">
                                            <div>
                                                <p className="font-semibold text-slate-900 dark:text-white">{p.payroll_month}/{p.payroll_year}</p>
                                                <p className="text-xs text-slate-500">Net: ${Number(p.net_salary).toFixed(2)}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <StatusBadge status={p.status} />
                                                <Link href={`/teacher/my-hr/payroll/${p.id}/slip`} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold">
                                                    <Printer className="h-3.5 w-3.5" />
                                                    <span>Slip</span>
                                                </Link>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </Card>
                    </div>
                </div>
            )}

            {leaveOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-md rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Apply for Leave</h3>
                            <button type="button" onClick={() => setLeaveOpen(false)}><X className="h-4 w-4 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); post('/teacher/my-hr/leaves', { onSuccess: () => { reset('reason'); setLeaveOpen(false); } }); }} className="mt-4 space-y-4">
                            <FormField label="Leave Type" required>
                                <select value={data.leave_type_id} onChange={(e) => setData('leave_type_id', e.target.value)} className="erp-input">
                                    {leaveTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                                </select>
                            </FormField>
                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Start Date" required error={errors.start_date}>
                                    <input type="date" value={data.start_date} onChange={(e) => setData('start_date', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="End Date" required>
                                    <input type="date" value={data.end_date} onChange={(e) => setData('end_date', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>
                            <FormField label="Reason" required error={errors.reason}>
                                <textarea rows={2} value={data.reason} onChange={(e) => setData('reason', e.target.value)} className="erp-input" />
                            </FormField>
                            <div className="flex justify-end gap-2">
                                <Button variant="secondary" onClick={() => setLeaveOpen(false)}>Cancel</Button>
                                <Button type="submit" variant="violet" loading={processing}>Submit</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </TeacherLayout>
    );
}
