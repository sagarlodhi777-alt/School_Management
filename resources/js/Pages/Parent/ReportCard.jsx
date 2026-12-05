import { Link } from '@inertiajs/react';
import { ArrowLeft, GraduationCap, Printer } from 'lucide-react';
import ParentLayout from '../../Layouts/ParentLayout';
import Button from '../../Components/UI/Button';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function ParentReportCard({ student, result, attendanceSummary, school }) {
    const enr = student?.current_enrollment;

    return (
        <ParentLayout
            title={`Report Card — ${result.name}`}
            subtitle={`${student.name} (${student.admission_no})`}
            actions={
                <div className="flex items-center gap-2 print:hidden">
                    <Link
                        href={`/parent/exams?student_id=${student.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back</span>
                    </Link>
                    <Button variant="gold" size="sm" icon={Printer} onClick={() => window.print()}>
                        Print / Save PDF
                    </Button>
                </div>
            }
        >
            <div className="mx-auto max-w-4xl rounded-[24px] border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm print:shadow-none print:border-slate-300 space-y-6">
                {/* School Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-6">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B1120] text-amber-400">
                            <GraduationCap className="h-6 w-6" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{school?.name}</h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{school?.tagline}</p>
                            {school?.address && <p className="text-[11px] text-slate-400">{school.address}</p>}
                        </div>
                    </div>
                    <div className="text-right">
                        <span className="inline-flex items-center rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                            Official Report Card
                        </span>
                        <p className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">{result.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{result.academic_year}</p>
                    </div>
                </div>

                {/* Student Info */}
                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 p-4 text-xs sm:text-sm">
                    <div>
                        <dt className="text-slate-500 dark:text-slate-400">Student Name</dt>
                        <dd className="mt-0.5 font-bold text-slate-900 dark:text-white">{student.name}</dd>
                    </div>
                    <div>
                        <dt className="text-slate-500 dark:text-slate-400">Admission No</dt>
                        <dd className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-white">{student.admission_no}</dd>
                    </div>
                    <div>
                        <dt className="text-slate-500 dark:text-slate-400">Class &amp; Section</dt>
                        <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                            {enr ? `${enr.school_class?.name} - ${enr.section?.name}` : '—'}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-slate-500 dark:text-slate-400">Roll No</dt>
                        <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">{enr?.roll_number || '—'}</dd>
                    </div>
                </dl>

                {/* Subject Marks Table */}
                <div className="overflow-x-auto rounded-2xl border border-stone-200 dark:border-slate-800">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-stone-200 dark:border-slate-800">
                            <tr>
                                <th className="px-4 py-3 w-14">S No.</th>
                                <th className="px-4 py-3">Subject</th>
                                <th className="px-4 py-3">Full Marks</th>
                                <th className="px-4 py-3">Pass Marks</th>
                                <th className="px-4 py-3">Obtained</th>
                                <th className="px-4 py-3">Grade</th>
                                <th className="px-4 py-3">Result</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 dark:divide-slate-800">
                            {result.subjects.map((sub, idx) => (
                                <tr key={sub.schedule_id}>
                                    <td className="px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">{idx + 1}</td>
                                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{sub.subject_name}</td>
                                    <td className="px-4 py-3 tabular-nums text-slate-600 dark:text-slate-300">{sub.full_marks}</td>
                                    <td className="px-4 py-3 tabular-nums text-slate-600 dark:text-slate-300">{sub.pass_marks}</td>
                                    <td className="px-4 py-3 font-bold tabular-nums text-slate-900 dark:text-white">
                                        {sub.is_absent ? 'Absent' : (sub.marks_obtained ?? '—')}
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-amber-700 dark:text-amber-400">{sub.grade || '—'}</td>
                                    <td className="px-4 py-3">
                                        <StatusBadge status={sub.is_absent ? 'absent' : (sub.passed ? 'passed' : 'failed')} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Overall Summary & Attendance */}
                <div className="grid sm:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20 p-4 space-y-2 text-sm">
                        <p className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">Overall Result</p>
                        <div className="flex items-center justify-between">
                            <span className="text-slate-600 dark:text-slate-300">Total Marks:</span>
                            <span className="font-bold text-slate-900 dark:text-white">{result.obtained_marks} / {result.total_marks}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-slate-600 dark:text-slate-300">Percentage &amp; Grade:</span>
                            <span className="font-bold text-amber-700 dark:text-amber-400">{result.percentage}% {result.grade ? `(${result.grade})` : ''}</span>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-stone-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-2 text-sm">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Attendance Summary</p>
                        <div className="flex items-center justify-between">
                            <span className="text-slate-600 dark:text-slate-300">Attendance Rate:</span>
                            <span className="font-bold text-slate-900 dark:text-white">{attendanceSummary?.percentage ?? 0}%</span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                            <span>Present: {attendanceSummary?.present ?? 0}</span>
                            <span>Absent: {attendanceSummary?.absent ?? 0}</span>
                            <span>Leave: {attendanceSummary?.leave ?? 0}</span>
                        </div>
                    </div>
                </div>
            </div>
        </ParentLayout>
    );
}
