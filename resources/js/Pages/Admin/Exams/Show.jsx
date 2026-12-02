import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Plus, Trash2, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function ExamShow({ examination, classes, subjects, teachers }) {
    const [open, setOpen] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        school_class_id: classes[0]?.id || '',
        section_id: classes[0]?.sections?.[0]?.id || '',
        subject_id: subjects[0]?.id || '',
        teacher_id: teachers[0]?.id || '',
        exam_date: examination.start_date || '',
        start_time: '09:00',
        end_time: '12:00',
        room_number: '',
        full_marks: 100,
        pass_marks: 33,
    });

    const sections = classes.find((c) => String(c.id) === String(data.school_class_id))?.sections || [];

    return (
        <AdminLayout
            title={examination.name}
            subtitle={`${examination.category?.name} · ${examination.academic_year?.name}`}
            actions={
                <div className="flex items-center gap-2">
                    <Link href="/admin/exams" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700">
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back</span>
                    </Link>
                    <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b1736] px-3.5 py-2 text-xs font-semibold text-white">
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Schedule</span>
                    </button>
                    {!examination.results_published && (
                        <button
                            type="button"
                            onClick={() => router.post(`/admin/exams/${examination.id}/publish`)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                        >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Publish Results</span>
                        </button>
                    )}
                </div>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900">Exam Schedules &amp; Marks Approval</h2>
                    <StatusBadge status={examination.results_published ? 'published' : examination.status} />
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3.5">Date</th>
                                <th className="px-5 py-3.5">Class &amp; Subject</th>
                                <th className="px-5 py-3.5">Teacher</th>
                                <th className="px-5 py-3.5">Marks (Pass/Full)</th>
                                <th className="px-5 py-3.5">Marks Status</th>
                                <th className="px-5 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {examination.schedules?.length === 0 ? (
                                <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-500">No schedules added yet.</td></tr>
                            ) : (
                                examination.schedules.map((sch) => (
                                    <tr key={sch.id}>
                                        <td className="px-5 py-3 font-medium text-slate-900">{sch.exam_date}</td>
                                        <td className="px-5 py-3 text-slate-700">{sch.school_class?.name} ({sch.section?.name}) · {sch.subject?.name}</td>
                                        <td className="px-5 py-3 text-slate-600">{sch.teacher?.name || '—'}</td>
                                        <td className="px-5 py-3 text-slate-600">{sch.pass_marks} / {sch.full_marks}</td>
                                        <td className="px-5 py-3"><StatusBadge status={sch.marks_status} /></td>
                                        <td className="px-5 py-3 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                {sch.marks_status === 'submitted' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => router.post(`/admin/exams/${examination.id}/schedules/${sch.id}/approve`)}
                                                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                                                    >
                                                        Approve Marks
                                                    </button>
                                                )}
                                                <button type="button" onClick={() => router.delete(`/admin/exams/${examination.id}/schedules/${sch.id}`)} className="text-rose-600">
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setOpen(false)} />
                    <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <h3 className="text-base font-bold text-slate-900">Add Exam Schedule</h3>
                            <button type="button" onClick={() => setOpen(false)}><X className="h-5 w-5 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); post(`/admin/exams/${examination.id}/schedules`, { onSuccess: () => { reset('room_number'); setOpen(false); } }); }} className="mt-4 space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                                <select value={data.school_class_id} onChange={(e) => setData({ ...data, school_class_id: e.target.value, section_id: '' })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                                <select value={data.section_id} onChange={(e) => setData('section_id', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    <option value="">Section</option>
                                    {sections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <select value={data.subject_id} onChange={(e) => setData('subject_id', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                                <select value={data.teacher_id} onChange={(e) => setData('teacher_id', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    <option value="">Teacher (optional)</option>
                                    {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <input type="date" value={data.exam_date} onChange={(e) => setData('exam_date', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                <input type="number" placeholder="Full Marks" value={data.full_marks} onChange={(e) => setData('full_marks', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                <input type="number" placeholder="Pass Marks" value={data.pass_marks} onChange={(e) => setData('pass_marks', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            {errors.subject_id && <p className="text-xs text-rose-600">{errors.subject_id}</p>}
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
                                <button type="submit" disabled={processing} className="rounded-xl bg-[#0b1736] px-4 py-2 text-xs font-semibold text-white">Save Schedule</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}

