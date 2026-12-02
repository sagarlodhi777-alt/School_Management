import { useEffect, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import TeacherLayout from '../../Layouts/TeacherLayout';

const STATUS_OPTIONS = ['present', 'absent', 'late', 'leave'];

export default function TeacherAttendance({ assignedGroups, activeGroup, enrollments, existing, attendanceDate }) {
    const [groupKey, setGroupKey] = useState(activeGroup?.key || '');
    const [date, setDate] = useState(attendanceDate || '');

    const buildRecords = () =>
        enrollments.map((enr) => ({
            student_id: enr.student_id,
            status: existing?.[enr.student_id]?.status || 'present',
            remarks: existing?.[enr.student_id]?.remarks || '',
        }));

    const { data, setData, post, processing } = useForm({
        academic_year_id: activeGroup?.academic_year_id || '',
        school_class_id: activeGroup?.school_class_id || '',
        section_id: activeGroup?.section_id || '',
        attendance_date: date,
        records: buildRecords(),
    });

    useEffect(() => {
        setData({
            academic_year_id: activeGroup?.academic_year_id || '',
            school_class_id: activeGroup?.school_class_id || '',
            section_id: activeGroup?.section_id || '',
            attendance_date: attendanceDate,
            records: buildRecords(),
        });
    }, [activeGroup, enrollments, existing, attendanceDate]);

    const applyFilters = (nextGroup = groupKey, nextDate = date) => {
        router.get('/teacher/attendance', {
            group: nextGroup || undefined,
            attendance_date: nextDate || undefined,
        }, { preserveState: true, replace: true });
    };

    const updateRecord = (studentId, field, value) => {
        setData(
            'records',
            data.records.map((r) => (r.student_id === studentId ? { ...r, [field]: value } : r)),
        );
    };

    return (
        <TeacherLayout title="Mark Attendance" subtitle="Mark daily attendance for your assigned classes">
            {assignedGroups.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                    You have no assigned classes yet.
                </div>
            ) : (
                <>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-wrap items-center gap-3">
                        <select value={groupKey} onChange={(e) => { setGroupKey(e.target.value); applyFilters(e.target.value, date); }} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                            {assignedGroups.map((g) => <option key={g.key} value={g.key}>{g.label}</option>)}
                        </select>
                        <input type="date" value={date} onChange={(e) => { setDate(e.target.value); applyFilters(groupKey, e.target.value); }} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm" />
                    </div>

                    <form onSubmit={(e) => { e.preventDefault(); post('/teacher/attendance'); }} className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                    <tr>
                                        <th className="px-5 py-3.5">Roll #</th>
                                        <th className="px-5 py-3.5">Student</th>
                                        <th className="px-5 py-3.5">Status</th>
                                        <th className="px-5 py-3.5">Remarks</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {enrollments.map((enr) => {
                                        const rec = data.records.find((r) => r.student_id === enr.student_id) || { status: 'present', remarks: '' };
                                        return (
                                            <tr key={enr.id}>
                                                <td className="px-5 py-3 font-mono text-xs text-slate-600">{enr.roll_number || '—'}</td>
                                                <td className="px-5 py-3">
                                                    <p className="font-semibold text-slate-900">{enr.student?.name}</p>
                                                    <p className="text-xs text-slate-400">{enr.student?.admission_no}</p>
                                                </td>
                                                <td className="px-5 py-3">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {STATUS_OPTIONS.map((st) => (
                                                            <button
                                                                key={st}
                                                                type="button"
                                                                onClick={() => updateRecord(enr.student_id, 'status', st)}
                                                                className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize border transition ${
                                                                    rec.status === st
                                                                        ? 'bg-[#2e1065] text-white border-[#2e1065]'
                                                                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                                                }`}
                                                            >
                                                                {st}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3">
                                                    <input type="text" value={rec.remarks} onChange={(e) => updateRecord(enr.student_id, 'remarks', e.target.value)} placeholder="Optional note" className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs" />
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {enrollments.length > 0 && (
                            <div className="p-4 border-t border-slate-200 bg-slate-50/50 flex justify-end">
                                <button type="submit" disabled={processing} className="rounded-xl bg-[#2e1065] px-5 py-2.5 text-xs font-semibold text-white hover:bg-purple-900 disabled:opacity-60">
                                    {processing ? 'Saving...' : 'Save Attendance'}
                                </button>
                            </div>
                        )}
                    </form>
                </>
            )}
        </TeacherLayout>
    );
}

