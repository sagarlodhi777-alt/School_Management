import { Award, Calendar, CheckCircle2, XCircle } from 'lucide-react';
import StudentLayout from '../../Layouts/StudentLayout';
import StatusBadge from '../../Components/UI/StatusBadge';
import StudentEmptyState from '../../Components/Student/StudentEmptyState';

export default function StudentExams({ schedules = [], publishedResults = [], enrolled }) {
    return (
        <StudentLayout
            title="Examinations & Results"
            subtitle="View your upcoming exam schedule and published results"
        >
            {!enrolled ? (
                <StudentEmptyState
                    icon={Award}
                    title="You are not currently enrolled in a class/section."
                    description="Once enrolled, your examination schedule and published results will appear here."
                />
            ) : (
                <>
                    {/* Exam Schedule */}
                    <section className="rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] overflow-hidden animate-erp-fade-up">
                        <div className="px-5 sm:px-6 py-4 border-b border-stone-100 dark:border-slate-800 flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 border border-[#D4AF37]/30 text-[#A67C00]">
                                <Calendar className="h-4 w-4" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-[#1F2937] dark:text-white">Exam Schedule</h2>
                                <p className="text-xs text-[#6B7280] dark:text-slate-400">Upcoming &amp; scheduled assessments</p>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-[#F8F7F2] text-[11px] font-bold uppercase tracking-wider text-[#6B7280] dark:text-slate-400 border-b border-stone-200 dark:border-slate-800/80">
                                    <tr>
                                        <th className="px-5 sm:px-6 py-3.5 w-14">S No.</th>
                                        <th className="px-5 sm:px-6 py-3.5">Examination</th>
                                        <th className="px-5 sm:px-6 py-3.5">Subject</th>
                                        <th className="px-5 sm:px-6 py-3.5">Date</th>
                                        <th className="px-5 sm:px-6 py-3.5">Pass / Full Marks</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-stone-100 dark:divide-slate-800">
                                    {schedules.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="p-6">
                                                <StudentEmptyState
                                                    icon={Calendar}
                                                    title="No exam schedules published yet."
                                                />
                                            </td>
                                        </tr>
                                    ) : (
                                        schedules.map((sch, idx) => (
                                            <tr
                                                key={sch.id}
                                                className="hover:bg-amber-50/25 transition-colors"
                                            >
                                                <td className="px-5 sm:px-6 py-3.5 text-xs font-semibold text-[#6B7280] dark:text-slate-400 tabular-nums whitespace-nowrap">
                                                    {idx + 1}
                                                </td>
                                                <td className="px-5 sm:px-6 py-3.5 font-semibold text-[#1F2937] dark:text-white">
                                                    {sch.examination?.name}
                                                </td>
                                                <td className="px-5 sm:px-6 py-3.5 text-[#1F2937] dark:text-white">
                                                    <span className="inline-flex items-center rounded-lg border border-[#D4AF37]/30 bg-amber-50/70 px-2.5 py-0.5 text-xs font-semibold text-[#A67C00]">
                                                        {sch.subject?.name}
                                                    </span>
                                                </td>
                                                <td className="px-5 sm:px-6 py-3.5 text-[#6B7280] dark:text-slate-400 whitespace-nowrap">
                                                    {sch.exam_date}
                                                </td>
                                                <td className="px-5 sm:px-6 py-3.5 text-[#6B7280] dark:text-slate-400 font-medium tabular-nums">
                                                    {sch.pass_marks} / {sch.full_marks}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Published Results */}
                    <section
                        style={{ animationDelay: '100ms' }}
                        className="space-y-4 animate-erp-fade-up"
                    >
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#111827] text-[#F5C451]">
                                <Award className="h-4 w-4" />
                            </div>
                            <h2 className="text-base font-bold text-[#1F2937] dark:text-white">Published Results</h2>
                        </div>

                        {publishedResults.length === 0 ? (
                            <StudentEmptyState
                                icon={Award}
                                title="No examination results have been published yet."
                                description="Once your exam marks are approved and results are published, your report cards will appear here."
                            />
                        ) : (
                            publishedResults.map((exam) => (
                                <div
                                    key={exam.id}
                                    className="rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] overflow-hidden"
                                >
                                    <div className="px-5 sm:px-6 py-4 border-b border-stone-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-stone-50/40">
                                        <div>
                                            <h3 className="text-base font-bold text-[#1F2937] dark:text-white">{exam.name}</h3>
                                            {exam.category?.name && (
                                                <p className="text-xs text-[#6B7280] dark:text-slate-400 mt-0.5">
                                                    {exam.category.name}
                                                </p>
                                            )}
                                        </div>
                                        <StatusBadge status="published" />
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-sm">
                                            <thead className="bg-[#F8F7F2] text-[11px] font-bold uppercase tracking-wider text-[#6B7280] dark:text-slate-400 border-b border-stone-200 dark:border-slate-800/80">
                                                <tr>
                                                    <th className="px-5 sm:px-6 py-3 w-14">S No.</th>
                                                    <th className="px-5 sm:px-6 py-3">Subject</th>
                                                    <th className="px-5 sm:px-6 py-3">Marks Obtained</th>
                                                    <th className="px-5 sm:px-6 py-3">Full Marks</th>
                                                    <th className="px-5 sm:px-6 py-3">Grade</th>
                                                    <th className="px-5 sm:px-6 py-3">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-stone-100 dark:divide-slate-800">
                                                {exam.schedules.map((sch, idx) => {
                                                    const mark = sch.marks?.[0];
                                                    const passed =
                                                        mark &&
                                                        !mark.is_absent &&
                                                        Number(mark.marks_obtained) >= Number(sch.pass_marks);
                                                    return (
                                                        <tr
                                                            key={sch.id}
                                                            className="hover:bg-amber-50/20 transition-colors"
                                                        >
                                                            <td className="px-5 sm:px-6 py-3.5 text-xs font-semibold text-[#6B7280] dark:text-slate-400 tabular-nums whitespace-nowrap">
                                                                {idx + 1}
                                                            </td>
                                                            <td className="px-5 sm:px-6 py-3.5 font-semibold text-[#1F2937] dark:text-white">
                                                                {sch.subject?.name}
                                                            </td>
                                                            <td className="px-5 sm:px-6 py-3.5 font-bold text-[#1F2937] dark:text-white tabular-nums">
                                                                {mark
                                                                    ? mark.is_absent
                                                                        ? 'Absent'
                                                                        : mark.marks_obtained
                                                                    : '—'}
                                                            </td>
                                                            <td className="px-5 sm:px-6 py-3.5 text-[#6B7280] dark:text-slate-400 tabular-nums">
                                                                {sch.full_marks}
                                                            </td>
                                                            <td className="px-5 sm:px-6 py-3.5">
                                                                {mark?.grade ? (
                                                                    <span className="inline-flex items-center rounded-lg border border-[#D4AF37]/40 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-[#A67C00]">
                                                                        {mark.grade}
                                                                    </span>
                                                                ) : (
                                                                    '—'
                                                                )}
                                                            </td>
                                                            <td className="px-5 sm:px-6 py-3.5">
                                                                {mark ? (
                                                                    <span
                                                                        className={`inline-flex items-center gap-1 text-xs font-bold ${
                                                                            passed
                                                                                ? 'text-[#10B981]'
                                                                                : 'text-[#E11D48]'
                                                                        }`}
                                                                    >
                                                                        {passed ? (
                                                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                                                        ) : (
                                                                            <XCircle className="h-3.5 w-3.5" />
                                                                        )}
                                                                        <span>{passed ? 'Pass' : 'Fail'}</span>
                                                                    </span>
                                                                ) : (
                                                                    '—'
                                                                )}
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ))
                        )}
                    </section>
                </>
            )}
        </StudentLayout>
    );
}
