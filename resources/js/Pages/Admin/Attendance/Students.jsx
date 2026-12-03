import { useEffect, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { ClipboardCheck, Save, Users } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';

const STATUS_OPTIONS = ['present', 'absent', 'late', 'leave'];

export default function AdminStudentAttendance({ enrollments = [], existing, academicYears = [], classes = [], filters }) {
    const [yearId, setYearId] = useState(filters.academic_year_id || '');
    const [classId, setClassId] = useState(filters.school_class_id || '');
    const [sectionId, setSectionId] = useState(filters.section_id || '');
    const [date, setDate] = useState(filters.attendance_date || '');

    const buildRecords = () =>
        enrollments.map((enr) => ({
            student_id: enr.student_id,
            status: existing?.[enr.student_id]?.status || 'present',
            remarks: existing?.[enr.student_id]?.remarks || '',
        }));

    const { data, setData, post, processing, errors } = useForm({
        academic_year_id: yearId,
        school_class_id: classId,
        section_id: sectionId,
        attendance_date: date,
        records: buildRecords(),
    });

    useEffect(() => {
        setData({
            academic_year_id: filters.academic_year_id,
            school_class_id: filters.school_class_id,
            section_id: filters.section_id,
            attendance_date: filters.attendance_date,
            records: buildRecords(),
        });
    }, [enrollments, existing, filters.attendance_date, filters.school_class_id, filters.section_id]);

    const sections = classes.find((c) => String(c.id) === String(classId))?.sections || [];

    const applyFilters = (y = yearId, c = classId, s = sectionId, d = date) => {
        router.get('/admin/attendance/students', {
            academic_year_id: y || undefined,
            school_class_id: c || undefined,
            section_id: s || undefined,
            attendance_date: d || undefined,
        }, { preserveState: true, replace: true });
    };

    const updateRecord = (studentId, field, value) => {
        setData(
            'records',
            data.records.map((r) => (r.student_id === studentId ? { ...r, [field]: value } : r)),
        );
    };

    return (
        <AdminLayout title="Student Attendance" subtitle="Mark and update daily student attendance">
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <select value={yearId} onChange={(e) => { setYearId(e.target.value); applyFilters(e.target.value, classId, sectionId, date); }} className="erp-input">
                    {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                </select>
                <select
                    value={classId}
                    onChange={(e) => {
                        const nextC = e.target.value;
                        const firstSec = classes.find((c) => String(c.id) === String(nextC))?.sections?.[0]?.id || '';
                        setClassId(nextC);
                        setSectionId(firstSec);
                        applyFilters(yearId, nextC, firstSec, date);
                    }}
                    className="erp-input"
                >
                    {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select value={sectionId} onChange={(e) => { setSectionId(e.target.value); applyFilters(yearId, classId, e.target.value, date); }} className="erp-input">
                    {sections.map((s) => <option key={s.id} value={s.id}>Section {s.name}</option>)}
                </select>
                <input type="date" value={date} onChange={(e) => { setDate(e.target.value); applyFilters(yearId, classId, sectionId, e.target.value); }} className="erp-input" />
            </div>

            <form onSubmit={(e) => { e.preventDefault(); post('/admin/attendance/students'); }} className="space-y-4">
                <DataTable
                    columns={[
                        { key: 'roll', label: 'Roll #' },
                        { key: 'student', label: 'Student' },
                        { key: 'status', label: 'Status' },
                        { key: 'remarks', label: 'Remarks' },
                    ]}
                    isEmpty={enrollments.length === 0}
                    emptyState={
                        <EmptyState
                            icon={Users}
                            title="No enrolled students found for this selection."
                            description="Select an academic year, class, and section with enrolled students."
                        />
                    }
                >
                    {enrollments.map((enr) => {
                        const rec = data.records.find((r) => r.student_id === enr.student_id) || { status: 'present', remarks: '' };
                        return (
                            <tr key={enr.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                                <td className="px-5 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-400">
                                    {enr.roll_number || '—'}
                                </td>
                                <td className="px-5 py-3.5">
                                    <p className="font-semibold text-slate-900 dark:text-white">{enr.student?.name}</p>
                                    <p className="text-xs text-slate-400">{enr.student?.admission_no}</p>
                                </td>
                                <td className="px-5 py-3.5">
                                    <div className="flex flex-wrap gap-1.5">
                                        {STATUS_OPTIONS.map((st) => (
                                            <button
                                                key={st}
                                                type="button"
                                                onClick={() => updateRecord(enr.student_id, 'status', st)}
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
                                        onChange={(e) => updateRecord(enr.student_id, 'remarks', e.target.value)}
                                        placeholder="Optional note"
                                        className="erp-input py-1.5 text-xs"
                                    />
                                </td>
                            </tr>
                        );
                    })}
                </DataTable>

                {enrollments.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            {(errors.records || errors.attendance_date) && (
                                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                                    {errors.records || errors.attendance_date}
                                </p>
                            )}
                        </div>
                        <Button type="submit" loading={processing} icon={Save}>
                            {processing ? 'Saving...' : 'Save Student Attendance'}
                        </Button>
                    </div>
                )}
            </form>
        </AdminLayout>
    );
}
