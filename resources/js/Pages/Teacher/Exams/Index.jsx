import { Link } from '@inertiajs/react';
import { Award, Edit3 } from 'lucide-react';
import TeacherLayout from '../../../Layouts/TeacherLayout';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function TeacherExamsIndex({ schedules }) {
    return (
        <TeacherLayout title="Examinations & Marks Entry" subtitle="View your assigned exam schedules and enter student marks">
            <DataTable
                columns={[
                    { key: 'exam', label: 'Examination' },
                    { key: 'class', label: 'Class & Subject' },
                    { key: 'date', label: 'Exam Date' },
                    { key: 'marks', label: 'Marks (Pass/Full)' },
                    { key: 'status', label: 'Status' },
                    { key: 'action', label: 'Action', className: 'text-right' },
                ]}
                isEmpty={schedules.length === 0}
                emptyState={
                    <EmptyState
                        icon={Award}
                        accent="violet"
                        title="No exam schedules assigned yet"
                        description="Assigned examination schedules for marks entry will appear here."
                    />
                }
            >
                {schedules.map((sch) => (
                    <tr key={sch.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">{sch.examination?.name}</td>
                        <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                            {sch.school_class?.name} ({sch.section?.name}) · {sch.subject?.name}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{sch.exam_date}</td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{sch.pass_marks} / {sch.full_marks}</td>
                        <td className="px-4 py-3.5"><StatusBadge status={sch.marks_status} /></td>
                        <td className="px-4 py-3.5 text-right">
                            <Link
                                href={`/teacher/exams/${sch.id}/marks`}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm shadow-violet-600/20 hover:from-[#4C1D95] hover:to-[#6D28D9] transition-all"
                            >
                                <Edit3 className="h-3.5 w-3.5" />
                                <span>Enter Marks</span>
                            </Link>
                        </td>
                    </tr>
                ))}
            </DataTable>
        </TeacherLayout>
    );
}
