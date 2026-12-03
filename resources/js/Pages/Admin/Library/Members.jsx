import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Plus, Users, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function LibraryMembers({ memberships, unlinkedStudents = [], unlinkedStaff = [], unlinkedTeachers = [] }) {
    const [open, setOpen] = useState(false);

    const { data, setData, post, processing, reset } = useForm({
        member_type: 'student',
        student_id: unlinkedStudents[0]?.id || '',
        staff_id: '',
        teacher_id: '',
        start_date: new Date().toISOString().slice(0, 10),
        expiry_date: new Date(Date.now() + 86400000 * 365).toISOString().slice(0, 10),
    });

    return (
        <AdminLayout
            title="Library Members"
            subtitle="Activate and manage student and staff library memberships"
            actions={<Button icon={Plus} onClick={() => setOpen(true)}>Add Member</Button>}
        >
            <DataTable
                columns={[
                    { key: 'num', label: 'Membership #' },
                    { key: 'member', label: 'Member' },
                    { key: 'type', label: 'Type' },
                    { key: 'dates', label: 'Validity' },
                    { key: 'active', label: 'Active Issues' },
                    { key: 'status', label: 'Status' },
                    { key: 'actions', label: 'Actions', className: 'text-right' },
                ]}
                isEmpty={memberships.data.length === 0}
                emptyState={<EmptyState icon={Users} title="No library members yet" description="Activate memberships for students or staff." action={<Button icon={Plus} onClick={() => setOpen(true)}>Add Member</Button>} />}
                paginationLinks={memberships.links}
                paginationMeta={{ from: memberships.from, to: memberships.to, total: memberships.total }}
            >
                {memberships.data.map((m) => (
                    <tr key={m.id}>
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-900 dark:text-white">{m.membership_number}</td>
                        <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                            {m.student?.name || m.staff?.full_name || m.teacher?.name || 'Member'}
                        </td>
                        <td className="px-4 py-3.5 capitalize text-xs text-slate-600 dark:text-slate-300">{m.member_type}</td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-500">{m.start_date} → {m.expiry_date || '∞'}</td>
                        <td className="px-4 py-3.5 font-semibold tabular-nums">{m.issues_count}</td>
                        <td className="px-4 py-3.5"><StatusBadge status={m.status} /></td>
                        <td className="px-4 py-3.5 text-right">
                            <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => router.put(`/admin/library/members/${m.id}`, { status: m.status === 'active' ? 'suspended' : 'active' })}
                            >
                                {m.status === 'active' ? 'Suspend' : 'Activate'}
                            </Button>
                        </td>
                    </tr>
                ))}
            </DataTable>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-md rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Activate Library Membership</h3>
                            <button type="button" onClick={() => setOpen(false)}><X className="h-4 w-4 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); post('/admin/library/members', { onSuccess: () => { reset(); setOpen(false); } }); }} className="mt-4 space-y-4">
                            <FormField label="Member Type" required>
                                <select value={data.member_type} onChange={(e) => setData({ ...data, member_type: e.target.value, student_id: '', staff_id: '', teacher_id: '' })} className="erp-input">
                                    <option value="student">Student</option>
                                    <option value="staff">Staff / Teacher</option>
                                </select>
                            </FormField>
                            {data.member_type === 'student' ? (
                                <FormField label="Select Student" required>
                                    <select value={data.student_id} onChange={(e) => setData('student_id', e.target.value)} className="erp-input">
                                        <option value="">Select</option>
                                        {unlinkedStudents.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.admission_no})</option>)}
                                    </select>
                                </FormField>
                            ) : (
                                <FormField label="Select Staff / Teacher" required>
                                    <select
                                        value={data.staff_id ? `staff:${data.staff_id}` : (data.teacher_id ? `teacher:${data.teacher_id}` : '')}
                                        onChange={(e) => {
                                            const [kind, id] = e.target.value.split(':');
                                            setData({ ...data, staff_id: kind === 'staff' ? id : '', teacher_id: kind === 'teacher' ? id : '' });
                                        }}
                                        className="erp-input"
                                    >
                                        <option value="">Select</option>
                                        {unlinkedStaff.map((s) => <option key={`s-${s.id}`} value={`staff:${s.id}`}>{s.full_name} ({s.employee_id})</option>)}
                                        {unlinkedTeachers.map((t) => <option key={`t-${t.id}`} value={`teacher:${t.id}`}>{t.name} (Teacher)</option>)}
                                    </select>
                                </FormField>
                            )}
                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Start Date" required><input type="date" value={data.start_date} onChange={(e) => setData('start_date', e.target.value)} className="erp-input" /></FormField>
                                <FormField label="Expiry Date"><input type="date" value={data.expiry_date} onChange={(e) => setData('expiry_date', e.target.value)} className="erp-input" /></FormField>
                            </div>
                            <div className="flex justify-end gap-2">
                                <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={processing}>Activate</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
