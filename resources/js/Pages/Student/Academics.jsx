import StudentLayout from '../../Layouts/StudentLayout';

export default function StudentAcademics({ enrollment, subjects, teachers, classTeacher }) {
    return (
        <StudentLayout title="My Academics" subtitle="Your current class, section, curriculum subjects, and assigned teachers">
            {!enrollment ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                    You are not currently enrolled in an academic class.
                </div>
            ) : (
                <>
                    <div className="grid sm:grid-cols-3 gap-4">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                            <p className="text-xs font-semibold uppercase text-slate-500">Academic Year</p>
                            <p className="mt-1 text-lg font-bold text-slate-900">{enrollment.academic_year?.name}</p>
                        </div>
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                            <p className="text-xs font-semibold uppercase text-slate-500">Class &amp; Section</p>
                            <p className="mt-1 text-lg font-bold text-emerald-800">{enrollment.school_class?.name} — Section {enrollment.section?.name}</p>
                        </div>
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                            <p className="text-xs font-semibold uppercase text-slate-500">Class Teacher</p>
                            <p className="mt-1 text-lg font-bold text-slate-900">{classTeacher?.teacher?.name || 'Not assigned'}</p>
                        </div>
                    </div>

                    <div className="grid lg:grid-cols-2 gap-6">
                        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                            <div className="px-5 py-4 border-b border-slate-200">
                                <h2 className="text-sm font-bold text-slate-900">My Subjects ({subjects.length})</h2>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {subjects.length === 0 ? (
                                    <p className="p-6 text-sm text-slate-500">No subjects mapped to your class yet.</p>
                                ) : (
                                    subjects.map((cs) => (
                                        <div key={cs.id} className="px-5 py-3 flex items-center justify-between text-sm">
                                            <div>
                                                <p className="font-semibold text-slate-900">{cs.subject?.name}</p>
                                                <p className="text-xs text-slate-500">{cs.subject?.code} · {cs.weekly_periods} periods/week</p>
                                            </div>
                                            <span className="text-xs font-semibold text-emerald-700">{cs.is_compulsory ? 'Compulsory' : 'Elective'}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                            <div className="px-5 py-4 border-b border-slate-200">
                                <h2 className="text-sm font-bold text-slate-900">Subject Teachers ({teachers.length})</h2>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {teachers.length === 0 ? (
                                    <p className="p-6 text-sm text-slate-500">No subject teachers assigned yet.</p>
                                ) : (
                                    teachers.map((ta) => (
                                        <div key={ta.id} className="px-5 py-3 flex items-center justify-between text-sm">
                                            <div>
                                                <p className="font-semibold text-slate-900">{ta.teacher?.name}</p>
                                                <p className="text-xs text-slate-500">{ta.teacher?.email}</p>
                                            </div>
                                            <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                                                {ta.subject?.name}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </>
            )}
        </StudentLayout>
    );
}

