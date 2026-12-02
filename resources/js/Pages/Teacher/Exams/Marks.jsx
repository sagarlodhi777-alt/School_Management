import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import TeacherLayout from '../../../Layouts/TeacherLayout';

export default function TeacherExamMarks({ schedule, enrollments, existingMarks }) {
    const initialMarks = enrollments.map((enr) => {
        const existing = existingMarks?.[enr.student_id];
        return {
            student_id: enr.student_id,
            marks_obtained: existing?.marks_obtained ?? 0,
            is_absent: Boolean(existing?.is_absent),
            remarks: existing?.remarks || '',
        };
    });

    const { data, setData, post, processing, errors } = useForm({
        submit_for_approval: false,
        marks: initialMarks,
    });

    const updateRow = (studentId, field, value) => {
        setData(
            'marks',
            data.marks.map((m) => (m.student_id === studentId ? { ...m, [field]: value } : m)),
        );
    };

    const submitForm = (submitForApproval) => {
        setData('submit_for_approval', submitForApproval);
        post(`/teacher/exams/${schedule.id}/marks`);
    };

    return (
        <TeacherLayout
            title={`${schedule.subject?.name} — Marks Entry`}
            subtitle={`${schedule.examination?.name} · ${schedule.school_class?.name} (${schedule.section?.name}) · Full Marks: ${schedule.full_marks}`}
            actions={
                <Link href="/teacher/exams" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700">
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back</span>
                </Link>
            }
        >
            {errors.marks && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{errors.marks}</div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3.5">Roll #</th>
                                <th className="px-5 py-3.5">Student</th>
                                <th className="px-5 py-3.5">Absent</th>
                                <th className="px-5 py-3.5">Marks (out of {schedule.full_marks})</th>
                                <th className="px-5 py-3.5">Remarks</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {enrollments.map((enr) => {
                                const row = data.marks.find((m) => m.student_id === enr.student_id) || { marks_obtained: 0, is_absent: false, remarks: '' };
                                return (
                                    <tr key={enr.id}>
                                        <td className="px-5 py-3 font-mono text-xs text-slate-600">{enr.roll_number || '—'}</td>
                                        <td className="px-5 py-3">
                                            <p className="font-semibold text-slate-900">{enr.student?.name}</p>
                                            <p className="text-xs text-slate-400">{enr.student?.admission_no}</p>
                                        </td>
                                        <td className="px-5 py-3">
                                            <input type="checkbox" checked={row.is_absent} onChange={(e) => updateRow(enr.student_id, 'is_absent', e.target.checked)} className="h-4 w-4 rounded border-slate-300" />
                                        </td>
                                        <td className="px-5 py-3">
                                            <input
                                                type="number"
                                                step="0.5"
                                                disabled={row.is_absent}
                                                value={row.marks_obtained}
                                                onChange={(e) => updateRow(enr.student_id, 'marks_obtained', e.target.value)}
                                                className="w-28 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm disabled:bg-slate-100"
                                            />
                                        </td>
                                        <td className="px-5 py-3">
                                            <input type="text" value={row.remarks} onChange={(e) => updateRow(enr.student_id, 'remarks', e.target.value)} className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs" />
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {enrollments.length > 0 && (
                    <div className="p-4 border-t border-slate-200 bg-slate-50/50 flex justify-end gap-2.5">
                        <button type="button" disabled={processing} onClick={() => submitForm(false)} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                            Save Draft
                        </button>
                        <button type="button" disabled={processing} onClick={() => submitForm(true)} className="rounded-xl bg-[#2e1065] px-4 py-2 text-xs font-semibold text-white hover:bg-purple-900">
                            Submit for Admin Approval
                        </button>
                    </div>
                )}
            </div>
        </TeacherLayout>
    );
}

