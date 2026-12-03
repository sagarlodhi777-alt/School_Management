import { useEffect, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Save, UserCheck } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';

const STATUS_OPTIONS = ['present', 'absent', 'late', 'leave'];

export default function AdminTeacherAttendance({ teachers = [], existing, attendanceDate }) {
    const [date, setDate] = useState(attendanceDate || '');

    const buildRecords = () =>
        teachers.map((t) => ({
            teacher_id: t.id,
            status: existing?.[t.id]?.status || 'present',
            remarks: existing?.[t.id]?.remarks || '',
        }));

    const { data, setData, post, processing, errors } = useForm({
        attendance_date: date,
        records: buildRecords(),
    });

    useEffect(() => {
        setData({
            attendance_date: attendanceDate,
            records: buildRecords(),
        });
    }, [teachers, existing, attendanceDate]);

    const updateRecord = (teacherId, field, value) => {
        setData(
            'records',
            data.records.map((r) => (r.teacher_id === teacherId ? { ...r, [field]: value } : r)),
        );
    };

    return (
        <AdminLayout title="Teacher Attendance" subtitle="Mark and track daily faculty attendance">
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-3">
                <label htmlFor="teacher-att-date" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Date:
                </label>
                <input
                    id="teacher-att-date"
                    type="date"
                    value={date}
                    onChange={(e) => {
                        setDate(e.target.value);
                        router.get('/admin/attendance/teachers', { attendance_date: e.target.value }, { preserveState: true, replace: true });
                    }}
                    className="erp-input w-full sm:w-52"
                />
            </div>

            <form onSubmit={(e) => { e.preventDefault(); post('/admin/attendance/teachers'); }} className="space-y-4">
                <DataTable
                    columns={[
                        { key: 'teacher', label: 'Teacher' },
                        { key: 'department', label: 'Department' },
                        { key: 'status', label: 'Status' },
                        { key: 'remarks', label: 'Remarks' },
                    ]}
                    isEmpty={teachers.length === 0}
                    emptyState={
                        <EmptyState
                            icon={UserCheck}
                            title="No active teachers found."
                            description="Add active teachers to mark daily faculty attendance."
                        />
                    }
                >
                    {teachers.map((t) => {
                        const rec = data.records.find((r) => r.teacher_id === t.id) || { status: 'present', remarks: '' };
                        return (
                            <tr key={t.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                                <td className="px-5 py-3.5">
                                    <p className="font-semibold text-slate-900 dark:text-white">{t.name}</p>
                                    <p className="text-xs text-slate-400">{t.employee_id}</p>
                                </td>
                                <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{t.department || '—'}</td>
                                <td className="px-5 py-3.5">
                                    <div className="flex flex-wrap gap-1.5">
                                        {STATUS_OPTIONS.map((st) => (
                                            <button
                                                key={st}
                                                type="button"
                                                onClick={() => updateRecord(t.id, 'status', st)}
                                                className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize border transition cursor-pointer ${
                                                    rec.status === st
                                                        ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
                                                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                                                }`}
                                            >
                                                {st}
                                            </button>
                                        ))}
                                    </div>
                                </td>
                                <td className="px-5 py-3.5">
                                    <input
                                        type="text"
                                        value={rec.remarks}
                                        onChange={(e) => updateRecord(t.id, 'remarks', e.target.value)}
                                        placeholder="Optional note"
                                        className="erp-input py-1.5 text-xs"
                                    />
                                </td>
                            </tr>
                        );
                    })}
                </DataTable>

                {teachers.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            {(errors.records || errors.attendance_date) && (
                                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                                    {errors.records || errors.attendance_date}
                                </p>
                            )}
                        </div>
                        <Button type="submit" loading={processing} icon={Save}>
                            {processing ? 'Saving...' : 'Save Teacher Attendance'}
                        </Button>
                    </div>
                )}
            </form>
        </AdminLayout>
    );
}
