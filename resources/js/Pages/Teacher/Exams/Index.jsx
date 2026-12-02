import { Link } from '@inertiajs/react';
import { Award, Edit3 } from 'lucide-react';
import TeacherLayout from '../../../Layouts/TeacherLayout';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function TeacherExamsIndex({ schedules }) {
    return (
        <TeacherLayout title="Examinations & Marks Entry" subtitle="View your assigned exam schedules and enter student marks">
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3.5">Examination</th>
                                <th className="px-5 py-3.5">Class &amp; Subject</th>
                                <th className="px-5 py-3.5">Exam Date</th>
                                <th className="px-5 py-3.5">Marks (Pass/Full)</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {schedules.length === 0 ? (
                                <tr><td colSpan={6} className="px-5 py-12 text-center text-slate-500"><Award className="mx-auto h-8 w-8 text-slate-300 mb-2" />No exam schedules assigned to you yet.</td></tr>
                            ) : (
                                schedules.map((sch) => (
                                    <tr key={sch.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-3.5 font-semibold text-slate-900">{sch.examination?.name}</td>
                                        <td className="px-5 py-3.5 text-slate-700">{sch.school_class?.name} ({sch.section?.name}) · {sch.subject?.name}</td>
                                        <td className="px-5 py-3.5 text-slate-600">{sch.exam_date}</td>
                                        <td className="px-5 py-3.5 text-slate-600">{sch.pass_marks} / {sch.full_marks}</td>
                                        <td className="px-5 py-3.5"><StatusBadge status={sch.marks_status} /></td>
                                        <td className="px-5 py-3.5 text-right">
                                            <Link href={`/teacher/exams/${sch.id}/marks`} className="inline-flex items-center gap-1 rounded-lg bg-[#2e1065] px-3 py-1.5 text-xs font-semibold text-white hover:bg-purple-900">
                                                <Edit3 className="h-3.5 w-3.5" />
                                                <span>Enter Marks</span>
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </TeacherLayout>
    );
}

