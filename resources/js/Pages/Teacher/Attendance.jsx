import { useEffect, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { CalendarCheck2, Save } from 'lucide-react';
import TeacherLayout from '../../Layouts/TeacherLayout';
import Button from '../../Components/UI/Button';
import Card from '../../Components/UI/Card';
import EmptyState from '../../Components/UI/EmptyState';

const STATUS_OPTIONS = ['present', 'absent', 'late', 'leave'];

const STATUS_ACTIVE_STYLES = {
    present: 'bg-emerald-600 text-white border-emerald-600 shadow-xs',
    absent: 'bg-rose-600 text-white border-rose-600 shadow-xs',
    late: 'bg-amber-500 text-white border-amber-500 shadow-xs',
    leave: 'bg-violet-700 text-white border-violet-700 shadow-xs',
};

export default function TeacherAttendance({ assignedGroups, activeGroup, enrollments, existing, attendanceDate }) {
    const [groupKey, setGroupKey] = useState(activeGroup?.key || '');
    const [date, setDate] = useState(attendanceDate || '');

    const buildRecords = () =>
        enrollments.map((enr) => ({
            student_id: enr.student_id,
            status: existing?.[enr.student_id]?.status || 'present',
            remarks: existing?.[enr.student_id]?.remarks || '',
        }));

    const { data, setData, post, processing, errors } = useForm({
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
                <Card>
                    <EmptyState
                        icon={CalendarCheck2}
                        accent="violet"
                        title="No assigned classes yet"
                        description="Once an administrator assigns classes or sections to you, you can mark attendance here."
                    />
                </Card>
            ) : (
                <>
                    <Card padding="p-4" className="flex flex-wrap items-center gap-3">
                        <select
                            value={groupKey}
                            onChange={(e) => {
                                setGroupKey(e.target.value);
                                applyFilters(e.target.value, date);
                            }}
                            className="erp-input w-full sm:w-72"
                        >
                            {assignedGroups.map((g) => (
                                <option key={g.key} value={g.key}>{g.label}</option>
                            ))}
                        </select>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => {
                                setDate(e.target.value);
                                applyFilters(groupKey, e.target.value);
                            }}
                            className="erp-input w-full sm:w-48"
                        />
                    </Card>

                    <form onSubmit={(e) => { e.preventDefault(); post('/teacher/attendance'); }}>
                        <Card>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50/80 dark:bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
                                        <tr>
                                            <th className="px-4 py-3.5 w-14">S No.</th>
                                            <th className="px-4 py-3.5">Roll #</th>
                                            <th className="px-4 py-3.5">Student</th>
                                            <th className="px-4 py-3.5">Status</th>
                                            <th className="px-4 py-3.5">Remarks</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {enrollments.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                                                    No students enrolled in this class section.
                                                </td>
                                            </tr>
                                        ) : (
                                            enrollments.map((enr, idx) => {
                                                const rec = data.records.find((r) => r.student_id === enr.student_id) || { status: 'present', remarks: '' };
                                                return (
                                                    <tr key={enr.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                                                        <td className="px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">{idx + 1}</td>
                                                        <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">{enr.roll_number || '—'}</td>
                                                        <td className="px-4 py-3">
                                                            <p className="font-semibold text-slate-900 dark:text-white">{enr.student?.name}</p>
                                                            <p className="text-xs text-slate-500 dark:text-slate-400">{enr.student?.admission_no}</p>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <div className="flex flex-wrap gap-1.5">
                                                                {STATUS_OPTIONS.map((st) => (
                                                                    <button
                                                                        key={st}
                                                                        type="button"
                                                                        onClick={() => updateRecord(enr.student_id, 'status', st)}
                                                                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize border transition ${
                                                                            rec.status === st
                                                                                ? STATUS_ACTIVE_STYLES[st]
                                                                                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                                                                        }`}
                                                                    >
                                                                        {st}
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <input
                                                                type="text"
                                                                value={rec.remarks}
                                                                onChange={(e) => updateRecord(enr.student_id, 'remarks', e.target.value)}
                                                                placeholder="Optional note"
                                                                className="erp-input py-1.5 text-xs"
                                                            />
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {enrollments.length > 0 && (
                                <div className="p-4 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        {(errors.records || errors.attendance_date) && (
                                            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{errors.records || errors.attendance_date}</p>
                                        )}
                                    </div>
                                    <Button type="submit" variant="violet" icon={Save} loading={processing}>
                                        Save Attendance
                                    </Button>
                                </div>
                            )}
                        </Card>
                    </form>
                </>
            )}
        </TeacherLayout>
    );
}
