import { useEffect, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import Card from '../../../Components/UI/Card';

const STATUSES = ['present', 'absent', 'half_day', 'late', 'leave', 'holiday'];

export default function StaffAttendance({ staffMembers = [], existing = {}, departments = [], filters }) {
    const [date, setDate] = useState(filters?.attendance_date || '');
    const [deptId, setDeptId] = useState(filters?.department_id || '');

    const buildRecords = () =>
        staffMembers.map((s) => ({
            staff_id: s.id,
            status: existing?.[s.id]?.status || 'present',
            check_in_time: existing?.[s.id]?.check_in_time || '',
            check_out_time: existing?.[s.id]?.check_out_time || '',
            remarks: existing?.[s.id]?.remarks || '',
        }));

    const { data, setData, post, processing } = useForm({
        attendance_date: date,
        records: buildRecords(),
    });

    useEffect(() => {
        setData({ attendance_date: filters?.attendance_date, records: buildRecords() });
    }, [staffMembers, existing, filters?.attendance_date]);

    const applyFilters = (nextDate = date, nextDept = deptId) => {
        router.get('/admin/staff/attendance', {
            attendance_date: nextDate || undefined,
            department_id: nextDept || undefined,
        }, { preserveState: true, replace: true });
    };

    const updateRec = (staffId, field, value) => {
        setData('records', data.records.map((r) => (r.staff_id === staffId ? { ...r, [field]: value } : r)));
    };

    return (
        <AdminLayout title="Staff Attendance" subtitle="Mark daily staff attendance, check-in/out times, and half-days">
            <Card padding="p-4" className="flex flex-wrap items-center gap-3">
                <input type="date" value={date} onChange={(e) => { setDate(e.target.value); applyFilters(e.target.value, deptId); }} className="erp-input w-48" />
                <select value={deptId} onChange={(e) => { setDeptId(e.target.value); applyFilters(date, e.target.value); }} className="erp-input w-52">
                    <option value="">All Departments</option>
                    {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
            </Card>

            <form onSubmit={(e) => { e.preventDefault(); post('/admin/staff/attendance'); }}>
                <Card>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50/80 dark:bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200 dark:border-slate-800">
                                <tr>
                                    <th className="px-4 py-3.5 w-14">S No.</th>
                                    <th className="px-4 py-3.5">Staff Member</th>
                                    <th className="px-4 py-3.5">Status</th>
                                    <th className="px-4 py-3.5">Check In</th>
                                    <th className="px-4 py-3.5">Check Out</th>
                                    <th className="px-4 py-3.5">Remarks</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {staffMembers.map((s, idx) => {
                                    const rec = data.records.find((r) => r.staff_id === s.id) || { status: 'present', check_in_time: '', check_out_time: '', remarks: '' };
                                    return (
                                        <tr key={s.id}>
                                            <td className="px-4 py-3 text-xs font-semibold text-slate-500 tabular-nums">{idx + 1}</td>
                                            <td className="px-4 py-3">
                                                <p className="font-semibold text-slate-900 dark:text-white">{s.full_name}</p>
                                                <p className="text-xs text-slate-500">{s.employee_id} · {s.department?.name || '—'}</p>
                                            </td>
                                            <td className="px-4 py-3">
                                                <select value={rec.status} onChange={(e) => updateRec(s.id, 'status', e.target.value)} className="erp-input py-1.5 text-xs w-32 capitalize">
                                                    {STATUSES.map((st) => <option key={st} value={st}>{st.replace('_', ' ')}</option>)}
                                                </select>
                                            </td>
                                            <td className="px-4 py-3">
                                                <input type="time" value={rec.check_in_time} onChange={(e) => updateRec(s.id, 'check_in_time', e.target.value)} className="erp-input py-1.5 text-xs w-28" />
                                            </td>
                                            <td className="px-4 py-3">
                                                <input type="time" value={rec.check_out_time} onChange={(e) => updateRec(s.id, 'check_out_time', e.target.value)} className="erp-input py-1.5 text-xs w-28" />
                                            </td>
                                            <td className="px-4 py-3">
                                                <input type="text" value={rec.remarks} onChange={(e) => updateRec(s.id, 'remarks', e.target.value)} className="erp-input py-1.5 text-xs" />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    {staffMembers.length > 0 && (
                        <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                            <Button type="submit" icon={Save} loading={processing}>Save Attendance</Button>
                        </div>
                    )}
                </Card>
            </form>
        </AdminLayout>
    );
}
