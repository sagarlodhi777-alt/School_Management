import { useEffect, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

const STATUS_OPTIONS = ['present', 'absent', 'late', 'leave'];

export default function AdminStudentAttendance({ enrollments, existing, academicYears, classes, filters }) {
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

    const { data, setData, post, processing } = useForm({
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
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-wrap items-center gap-3">
                <select value={yearId} onChange={(e) => { setYearId(e.target.value); applyFilters(e.target.value, classId, sectionId, date); }} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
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
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                >
                    {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select value={sectionId} onChange={(e) => { setSectionId(e.target.value); applyFilters(yearId, classId, e.target.value, date); }} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                    {sections.map((s) => <option key={s.id} value={s.id}>Section {s.name}</option>)}
                </select>
                <input type="date" value={date} onChange={(e) => { setDate(e.target.value); applyFilters(yearId, classId, sectionId, e.target.value); }} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm" />
            </div>

            <form onSubmit={(e) => { e.preventDefault(); post('/admin/attendance/students'); }} className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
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
                            {enrollments.length === 0 ? (
                                <tr><td colSpan={4} className="px-5 py-10 text-center text-slate-500">No enrolled students found for this selection.</td></tr>
                            ) : (
                                enrollments.map((enr) => {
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
                                                <input
                                                    type="text"
                                                    value={rec.remarks}
                                                    onChange={(e) => updateRecord(enr.student_id, 'remarks', e.target.value)}
                                                    placeholder="Optional note"
                                                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs"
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
                    <div className="p-4 border-t border-slate-200 bg-slate-50/50 flex justify-end">
                        <button type="submit" disabled={processing} className="rounded-xl bg-[#0b1736] px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-900 disabled:opacity-60">
                            {processing ? 'Saving...' : 'Save Student Attendance'}
                        </button>
                    </div>
                )}
            </form>
        </AdminLayout>
    );
}

