import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import TimetableGrid from '../../../Components/Timetable/TimetableGrid';

export default function AdminTimetableIndex({ entries, periods, academicYears, classes, subjects, teachers, days, filters }) {
    const [yearId, setYearId] = useState(filters.academic_year_id || '');
    const [classId, setClassId] = useState(filters.school_class_id || '');
    const [sectionId, setSectionId] = useState(filters.section_id || '');
    const [slotModal, setSlotModal] = useState(null);

    const { data, setData, post, processing, errors, clearErrors } = useForm({
        academic_year_id: yearId,
        school_class_id: classId,
        section_id: sectionId,
        period_id: '',
        day_of_week: '',
        subject_id: subjects[0]?.id || '',
        teacher_id: teachers[0]?.id || '',
        room_number: '',
        status: 'active',
    });

    const sections = classes.find((c) => String(c.id) === String(classId))?.sections || [];

    const applyFilters = (nextYear = yearId, nextClass = classId, nextSection = sectionId) => {
        router.get('/admin/timetables', {
            academic_year_id: nextYear || undefined,
            school_class_id: nextClass || undefined,
            section_id: nextSection || undefined,
        }, { preserveState: true, replace: true });
    };

    const openSlot = (day, period, existing) => {
        clearErrors();
        setSlotModal({ day, period });
        setData({
            academic_year_id: yearId,
            school_class_id: classId,
            section_id: sectionId,
            period_id: period.id,
            day_of_week: day,
            subject_id: existing?.subject_id || subjects[0]?.id || '',
            teacher_id: existing?.teacher_id || teachers[0]?.id || '',
            room_number: existing?.room_number || '',
            status: 'active',
        });
    };

    return (
        <AdminLayout title="Class Timetable" subtitle="Create and manage weekly class-section timetables with conflict protection">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-wrap items-center gap-3">
                <select value={yearId} onChange={(e) => { setYearId(e.target.value); applyFilters(e.target.value, classId, sectionId); }} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                    {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                </select>
                <select
                    value={classId}
                    onChange={(e) => {
                        const nextC = e.target.value;
                        const firstSec = classes.find((c) => String(c.id) === String(nextC))?.sections?.[0]?.id || '';
                        setClassId(nextC);
                        setSectionId(firstSec);
                        applyFilters(yearId, nextC, firstSec);
                    }}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                >
                    {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select value={sectionId} onChange={(e) => { setSectionId(e.target.value); applyFilters(yearId, classId, e.target.value); }} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                    {sections.map((s) => <option key={s.id} value={s.id}>Section {s.name}</option>)}
                </select>
            </div>

            <TimetableGrid
                days={days}
                periods={periods}
                entries={entries}
                mode="class"
                editable
                onSelectSlot={openSlot}
                onDeleteSlot={(slot) => router.delete(`/admin/timetables/${slot.id}`)}
            />

            {slotModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setSlotModal(null)} />
                    <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                            <h3 className="text-base font-bold text-slate-900 capitalize">
                                {slotModal.day} — {slotModal.period.name}
                            </h3>
                            <button type="button" onClick={() => setSlotModal(null)}><X className="h-5 w-5 text-slate-400" /></button>
                        </div>

                        <form onSubmit={(e) => { e.preventDefault(); post('/admin/timetables', { onSuccess: () => setSlotModal(null) }); }} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                                <select value={data.subject_id} onChange={(e) => setData('subject_id', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    {subjects.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                                </select>
                                {errors.subject_id && <p className="mt-1 text-xs text-rose-600">{errors.subject_id}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Teacher</label>
                                <select value={data.teacher_id} onChange={(e) => setData('teacher_id', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    {teachers.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.employee_id})</option>)}
                                </select>
                                {errors.teacher_id && <p className="mt-1 text-xs text-rose-600">{errors.teacher_id}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Room Number (optional)</label>
                                <input type="text" value={data.room_number} onChange={(e) => setData('room_number', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setSlotModal(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
                                <button type="submit" disabled={processing} className="rounded-xl bg-[#0b1736] px-4 py-2 text-xs font-semibold text-white">Save Slot</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}

