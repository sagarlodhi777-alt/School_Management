import { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import TimetableGrid from '../../../Components/Timetable/TimetableGrid';

export default function AdminTeacherTimetable({ entries, periods, academicYears, teachers, days, filters }) {
    const [yearId, setYearId] = useState(filters.academic_year_id || '');
    const [teacherId, setTeacherId] = useState(filters.teacher_id || '');

    const applyFilters = (nextYear = yearId, nextTeacher = teacherId) => {
        router.get('/admin/timetables/teacher', {
            academic_year_id: nextYear || undefined,
            teacher_id: nextTeacher || undefined,
        }, { preserveState: true, replace: true });
    };

    return (
        <AdminLayout title="Teacher Timetable" subtitle="View weekly teaching schedule for any faculty member">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-wrap items-center gap-3">
                <select value={yearId} onChange={(e) => { setYearId(e.target.value); applyFilters(e.target.value, teacherId); }} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                    {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                </select>
                <select value={teacherId} onChange={(e) => { setTeacherId(e.target.value); applyFilters(yearId, e.target.value); }} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                    {teachers.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.employee_id})</option>)}
                </select>
            </div>

            <TimetableGrid days={days} periods={periods} entries={entries} mode="teacher" />
        </AdminLayout>
    );
}

