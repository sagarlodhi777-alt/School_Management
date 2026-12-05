import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Save } from 'lucide-react';
import TeacherLayout from '../../../Layouts/TeacherLayout';
import Button from '../../../Components/UI/Button';
import Card from '../../../Components/UI/Card';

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
                <Link
                    href="/teacher/exams"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back</span>
                </Link>
            }
        >
            {errors.marks && (
                <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-300">
                    {errors.marks}
                </div>
            )}

            <Card>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50/80 dark:bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
                            <tr>
                                <th className="px-4 py-3.5 w-14">S No.</th>
                                <th className="px-4 py-3.5">Roll #</th>
                                <th className="px-4 py-3.5">Student</th>
                                <th className="px-4 py-3.5">Absent</th>
                                <th className="px-4 py-3.5">Marks (out of {schedule.full_marks})</th>
                                <th className="px-4 py-3.5">Remarks</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {enrollments.map((enr, idx) => {
                                const row = data.marks.find((m) => m.student_id === enr.student_id) || { marks_obtained: 0, is_absent: false, remarks: '' };
                                return (
                                    <tr key={enr.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                                        <td className="px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">{idx + 1}</td>
                                        <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">{enr.roll_number || '—'}</td>
                                        <td className="px-4 py-3">
                                            <p className="font-semibold text-slate-900 dark:text-white">{enr.student?.name}</p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">{enr.student?.admission_no}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <input
                                                type="checkbox"
                                                checked={row.is_absent}
                                                onChange={(e) => updateRow(enr.student_id, 'is_absent', e.target.checked)}
                                                className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-violet-600 focus:ring-violet-500"
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <input
                                                type="number"
                                                step="0.5"
                                                disabled={row.is_absent}
                                                value={row.marks_obtained}
                                                onChange={(e) => updateRow(enr.student_id, 'marks_obtained', e.target.value)}
                                                className="erp-input w-28 py-1.5 disabled:opacity-50"
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <input
                                                type="text"
                                                value={row.remarks}
                                                onChange={(e) => updateRow(enr.student_id, 'remarks', e.target.value)}
                                                className="erp-input py-1.5 text-xs"
                                            />
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {enrollments.length > 0 && (
                    <div className="p-4 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-wrap justify-end gap-2.5">
                        <Button variant="secondary" icon={Save} disabled={processing} onClick={() => submitForm(false)}>
                            Save Draft
                        </Button>
                        <Button variant="violet" icon={CheckCircle2} loading={processing} onClick={() => submitForm(true)}>
                            Submit for Admin Approval
                        </Button>
                    </div>
                )}
            </Card>
        </TeacherLayout>
    );
}
