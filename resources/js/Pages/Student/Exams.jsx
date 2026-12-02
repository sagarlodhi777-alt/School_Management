import StudentLayout from '../../Layouts/StudentLayout';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function StudentExams({ schedules, publishedResults, enrolled }) {
    return (
        <StudentLayout title="Examinations & Results" subtitle="View your upcoming exam schedule and published results">
            {!enrolled ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                    You are not currently enrolled in a class/section.
                </div>
            ) : (
                <>
                    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-200">
                            <h2 className="text-sm font-bold text-slate-900">Exam Schedule</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                    <tr>
                                        <th className="px-5 py-3.5">Examination</th>
                                        <th className="px-5 py-3.5">Subject</th>
                                        <th className="px-5 py-3.5">Date</th>
                                        <th className="px-5 py-3.5">Pass / Full Marks</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {schedules.length === 0 ? (
                                        <tr><td colSpan={4} className="px-5 py-8 text-center text-slate-500">No exam schedules published yet.</td></tr>
                                    ) : (
                                        schedules.map((sch) => (
                                            <tr key={sch.id}>
                                                <td className="px-5 py-3 font-semibold text-slate-900">{sch.examination?.name}</td>
                                                <td className="px-5 py-3 text-slate-700">{sch.subject?.name}</td>
                                                <td className="px-5 py-3 text-slate-600">{sch.exam_date}</td>
                                                <td className="px-5 py-3 text-slate-600">{sch.pass_marks} / {sch.full_marks}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-base font-bold text-slate-900">Published Results</h2>
                        {publishedResults.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                                No examination results have been published yet.
                            </div>
                        ) : (
                            publishedResults.map((exam) => (
                                <div key={exam.id} className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                                    <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                                        <div>
                                            <h3 className="font-bold text-slate-900">{exam.name}</h3>
                                            <p className="text-xs text-slate-500">{exam.category?.name}</p>
                                        </div>
                                        <StatusBadge status="published" />
                                    </div>
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                                            <tr>
                                                <th className="px-5 py-3">Subject</th>
                                                <th className="px-5 py-3">Marks Obtained</th>
                                                <th className="px-5 py-3">Full Marks</th>
                                                <th className="px-5 py-3">Grade</th>
                                                <th className="px-5 py-3">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {exam.schedules.map((sch) => {
                                                const mark = sch.marks?.[0];
                                                const passed = mark && !mark.is_absent && Number(mark.marks_obtained) >= Number(sch.pass_marks);
                                                return (
                                                    <tr key={sch.id}>
                                                        <td className="px-5 py-3 font-medium text-slate-900">{sch.subject?.name}</td>
                                                        <td className="px-5 py-3 font-semibold text-slate-900">{mark ? (mark.is_absent ? 'Absent' : mark.marks_obtained) : '—'}</td>
                                                        <td className="px-5 py-3 text-slate-600">{sch.full_marks}</td>
                                                        <td className="px-5 py-3 font-bold text-emerald-700">{mark?.grade || '—'}</td>
                                                        <td className="px-5 py-3">
                                                            {mark ? (
                                                                <span className={`text-xs font-bold ${passed ? 'text-emerald-700' : 'text-rose-700'}`}>
                                                                    {passed ? 'Pass' : 'Fail'}
                                                                </span>
                                                            ) : '—'}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            ))
                        )}
                    </div>
                </>
            )}
        </StudentLayout>
    );
}

