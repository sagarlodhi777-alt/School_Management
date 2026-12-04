import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { Clock, BookOpen, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import TimetableGrid from '../../../Components/Timetable/TimetableGrid';
import Button from '../../../Components/UI/Button';
import { Card } from '../../../Components/UI/Card';
import FormField from '../../../Components/UI/FormField';

export default function AdminTimetableIndex({
    entries,
    periods,
    hasClassSpecificPeriods = false,
    hasClassMappedSubjects = false,
    academicYears = [],
    classes = [],
    subjects = [],
    teachers = [],
    days,
    filters,
}) {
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
            <Card padding="p-4" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select value={yearId} onChange={(e) => { setYearId(e.target.value); applyFilters(e.target.value, classId, sectionId); }} className="erp-input">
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
                    className="erp-input"
                >
                    {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select value={sectionId} onChange={(e) => { setSectionId(e.target.value); applyFilters(yearId, classId, e.target.value); }} className="erp-input">
                    {sections.map((s) => <option key={s.id} value={s.id}>Section {s.name}</option>)}
                </select>
            </Card>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-xs">
                <div className="flex flex-wrap items-center gap-4 text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                        Periods:{' '}
                        <strong className="text-slate-900 dark:text-white">
                            {hasClassSpecificPeriods ? 'Class-Specific Timings' : 'Global Default Timings'}
                        </strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <BookOpen className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        Subjects:{' '}
                        <strong className="text-slate-900 dark:text-white">
                            {hasClassMappedSubjects ? 'Class-Mapped Subjects' : 'All Active Subjects'}
                        </strong>
                    </span>
                </div>
                <div className="flex items-center gap-3">
                    <Link
                        href={classId ? `/admin/timetables/periods?school_class_id=${classId}` : '/admin/timetables/periods'}
                        className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                        Customize Class Periods &amp; Timings
                    </Link>
                    <Link
                        href="/admin/academic/class-subjects"
                        className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                        Map Class Subjects
                    </Link>
                </div>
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
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-erp-fade-in">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setSlotModal(null)} />
                    <div className="relative z-10 w-full max-w-md rounded-[20px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 animate-erp-fade-up">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white capitalize">
                                {slotModal.day} — {slotModal.period.name}
                            </h3>
                            <button type="button" onClick={() => setSlotModal(null)} className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={(e) => { e.preventDefault(); post('/admin/timetables', { onSuccess: () => setSlotModal(null) }); }} className="mt-4 space-y-4">
                            <FormField label="Subject" required error={errors.subject_id}>
                                <select value={data.subject_id} onChange={(e) => setData('subject_id', e.target.value)} className="erp-input">
                                    {subjects.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                                </select>
                            </FormField>
                            <FormField label="Teacher" required error={errors.teacher_id}>
                                <select value={data.teacher_id} onChange={(e) => setData('teacher_id', e.target.value)} className="erp-input">
                                    {teachers.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.employee_id})</option>)}
                                </select>
                            </FormField>
                            <FormField label="Room Number (optional)" error={errors.room_number}>
                                <input type="text" value={data.room_number} onChange={(e) => setData('room_number', e.target.value)} className="erp-input" />
                            </FormField>
                            <div className="flex justify-end gap-2 pt-2">
                                <Button variant="secondary" onClick={() => setSlotModal(null)}>Cancel</Button>
                                <Button type="submit" loading={processing}>Save Slot</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
