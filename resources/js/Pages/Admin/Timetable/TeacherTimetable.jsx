import { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import TimetableGrid from '../../../Components/Timetable/TimetableGrid';
import { Card } from '../../../Components/UI/Card';

export default function AdminTeacherTimetable({ entries, periods, academicYears = [], teachers = [], days, filters }) {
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
            <Card padding="p-4" className="flex flex-wrap items-center gap-3">
                <select value={yearId} onChange={(e) => { setYearId(e.target.value); applyFilters(e.target.value, teacherId); }} className="erp-input w-full sm:w-52">
                    {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                </select>
                <select value={teacherId} onChange={(e) => { setTeacherId(e.target.value); applyFilters(yearId, e.target.value); }} className="erp-input w-full sm:w-72">
                    {teachers.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.employee_id})</option>)}
                </select>
            </Card>

            <Card padding="p-3 sm:p-4">
                <TimetableGrid days={days} periods={periods} entries={entries} mode="teacher" />
            </Card>
        </AdminLayout>
    );
}
