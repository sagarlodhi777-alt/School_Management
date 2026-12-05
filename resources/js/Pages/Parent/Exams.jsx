import { Link } from '@inertiajs/react';
import { Award, Calendar, FileCheck2, Printer } from 'lucide-react';
import ParentLayout from '../../Layouts/ParentLayout';
import ChildSwitcher from '../../Components/Parent/ChildSwitcher';
import Card, { CardHeader } from '../../Components/UI/Card';
import DataTable from '../../Components/UI/DataTable';
import EmptyState from '../../Components/UI/EmptyState';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function ParentExams({ children = [], activeChild, enrolled, schedules = [], publishedResults = [] }) {
    return (
        <ParentLayout
            title="Examinations & Published Results"
            subtitle={activeChild ? `Academic assessments for ${activeChild.name}` : 'Examination schedules and results'}
        >
            <ChildSwitcher childrenList={children} activeChild={activeChild} baseUrl="/parent/exams" />

            {!enrolled ? (
                <Card>
                    <EmptyState
                        icon={Award}
                        accent="gold"
                        title="Student not currently enrolled"
                        description="Examination schedules and results will appear once the student is enrolled in a class."
                    />
                </Card>
            ) : (
                <div className="space-y-6">
                    {/* Published Results */}
                    <section className="space-y-4">
                        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                            Published Examination Results
                        </h2>

                        {publishedResults.length === 0 ? (
                            <Card>
                                <EmptyState
                                    icon={FileCheck2}
                                    accent="gold"
                                    title="No published results yet"
                                    description="Only officially published examination results are visible here."
                                />
                            </Card>
                        ) : (
                            publishedResults.map((exam) => (
                                <Card key={exam.id}>
                                    <CardHeader
                                        icon={Award}
                                        iconClassName="bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900"
                                        title={exam.name}
                                        subtitle={`${exam.academic_year || ''} · ${exam.category || 'Examination'} · Total: ${exam.obtained_marks} / ${exam.total_marks} (${exam.percentage}%${exam.grade ? ` · Grade ${exam.grade}` : ''})`}
                                        action={
                                            <div className="flex items-center gap-2">
                                                <StatusBadge status={exam.passed ? 'passed' : 'failed'} />
                                                <Link
                                                    href={`/parent/report-cards/${exam.id}?student_id=${activeChild?.id}`}
                                                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0B1120] to-[#1E293B] px-3.5 py-2 text-xs font-semibold text-amber-300 hover:from-[#111827] hover:to-[#334155]"
                                                >
                                                    <Printer className="h-3.5 w-3.5" />
                                                    <span>Report Card</span>
                                                </Link>
                                            </div>
                                        }
                                    />
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-sm">
                                            <thead className="bg-slate-50/80 dark:bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-stone-200/80 dark:border-slate-800">
                                                <tr>
                                                    <th className="px-4 py-3 w-14">S No.</th>
                                                    <th className="px-4 py-3">Subject</th>
                                                    <th className="px-4 py-3">Pass / Full</th>
                                                    <th className="px-4 py-3">Obtained</th>
                                                    <th className="px-4 py-3">Percentage</th>
                                                    <th className="px-4 py-3">Grade</th>
                                                    <th className="px-4 py-3">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-stone-100 dark:divide-slate-800">
                                                {exam.subjects.map((sub, idx) => (
                                                    <tr key={sub.schedule_id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                                                        <td className="px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">{idx + 1}</td>
                                                        <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                                                            {sub.subject_name} <span className="font-mono text-xs text-slate-400">({sub.subject_code})</span>
                                                        </td>
                                                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300 tabular-nums">{sub.pass_marks} / {sub.full_marks}</td>
                                                        <td className="px-4 py-3 font-bold text-slate-900 dark:text-white tabular-nums">
                                                            {sub.is_absent ? 'Absent' : (sub.marks_obtained ?? '—')}
                                                        </td>
                                                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300 tabular-nums">{sub.percentage}%</td>
                                                        <td className="px-4 py-3 font-semibold text-amber-700 dark:text-amber-400">{sub.grade || '—'}</td>
                                                        <td className="px-4 py-3">
                                                            <StatusBadge status={sub.is_absent ? 'absent' : (sub.passed ? 'passed' : 'failed')} />
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </Card>
                            ))
                        )}
                    </section>

                    {/* Examination Schedule */}
                    <section className="space-y-3">
                        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                            Examination Schedule
                        </h2>
                        <DataTable
                            columns={[
                                { key: 'exam', label: 'Examination' },
                                { key: 'subject', label: 'Subject' },
                                { key: 'date', label: 'Exam Date' },
                                { key: 'time', label: 'Time' },
                                { key: 'room', label: 'Room' },
                            ]}
                            isEmpty={schedules.length === 0}
                            emptyState={
                                <EmptyState
                                    icon={Calendar}
                                    accent="gold"
                                    title="No examination schedules"
                                    description="Upcoming examination dates for this class will appear here."
                                />
                            }
                        >
                            {schedules.map((sch) => (
                                <tr key={sch.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                                    <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">{sch.examination?.name}</td>
                                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">{sch.subject?.name}</td>
                                    <td className="px-4 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">{sch.exam_date}</td>
                                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{sch.start_time || '—'} – {sch.end_time || '—'}</td>
                                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{sch.room_number || '—'}</td>
                                </tr>
                            ))}
                        </DataTable>
                    </section>
                </div>
            )}
        </ParentLayout>
    );
}
