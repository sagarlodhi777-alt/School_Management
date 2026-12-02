import { useEffect, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

const STATUS_OPTIONS = ['present', 'absent', 'late', 'leave'];

export default function AdminTeacherAttendance({ teachers, existing, attendanceDate }) {
    const [date, setDate] = useState(attendanceDate || '');

    const buildRecords = () =>
        teachers.map((t) => ({
            teacher_id: t.id,
            status: existing?.[t.id]?.status || 'present',
            remarks: existing?.[t.id]?.remarks || '',
        }));

    const { data, setData, post, processing } = useForm({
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
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex items-center gap-3">
                <label className="text-xs font-semibold text-slate-600">Date:</label>
                <input
                    type="date"
                    value={date}
                    onChange={(e) => {
                        setDate(e.target.value);
                        router.get('/admin/attendance/teachers', { attendance_date: e.target.value }, { preserveState: true, replace: true });
                    }}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                />
            </div>

            <form onSubmit={(e) => { e.preventDefault(); post('/admin/attendance/teachers'); }} className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3.5">Teacher</th>
                                <th className="px-5 py-3.5">Department</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5">Remarks</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {teachers.map((t) => {
                                const rec = data.records.find((r) => r.teacher_id === t.id) || { status: 'present', remarks: '' };
                                return (
                                    <tr key={t.id}>
                                        <td className="px-5 py-3">
                                            <p className="font-semibold text-slate-900">{t.name}</p>
                                            <p className="text-xs text-slate-400">{t.employee_id}</p>
                                        </td>
                                        <td className="px-5 py-3 text-slate-600">{t.department || '—'}</td>
                                        <td className="px-5 py-3">
                                            <div className="flex flex-wrap gap-1.5">
                                                {STATUS_OPTIONS.map((st) => (
                                                    <button
                                                        key={st}
                                                        type="button"
                                                        onClick={() => updateRecord(t.id, 'status', st)}
                                                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize border transition ${
                                                            rec.status === st
                                                                ? 'bg-[#0b1736] text-white border-[#0b1736]'
                                                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                                        }`}
                                                    >
                                                        {st}
                                                    </button>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-5 py-3">
                                            <input type="text" value={rec.remarks} onChange={(e) => updateRecord(t.id, 'remarks', e.target.value)} placeholder="Optional note" className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs" />
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {teachers.length > 0 && (
                    <div className="p-4 border-t border-slate-200 bg-slate-50/50 flex justify-end">
                        <button type="submit" disabled={processing} className="rounded-xl bg-[#0b1736] px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-900 disabled:opacity-60">
                            {processing ? 'Saving...' : 'Save Teacher Attendance'}
                        </button>
                    </div>
                )}
            </form>
        </AdminLayout>
    );
}

