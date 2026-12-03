import { BookOpen, Calendar, GraduationCap, School, UserCheck, Users } from 'lucide-react';
import StudentLayout from '../../Layouts/StudentLayout';
import StudentEmptyState from '../../Components/Student/StudentEmptyState';

export default function StudentAcademics({ enrollment, subjects = [], teachers = [], classTeacher }) {
    return (
        <StudentLayout
            title="My Academics"
            subtitle="Your current class, section, curriculum subjects, and assigned teachers"
        >
            {!enrollment ? (
                <StudentEmptyState
                    icon={School}
                    title="You are not currently enrolled in an academic class."
                    description="Once your class and section enrollment is completed, your subjects and assigned teachers will appear here."
                />
            ) : (
                <>
                    {/* Academic Overview Summary Cards */}
                    <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                        <div className="group relative overflow-hidden rounded-[20px] border border-stone-200/80 bg-gradient-to-br from-amber-50/70 via-white to-white p-5 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60 animate-erp-fade-up">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#6B7280] dark:text-slate-400">
                                        Academic Year
                                    </p>
                                    <p className="mt-2 text-xl font-bold text-[#1F2937] dark:text-white">
                                        {enrollment.academic_year?.name}
                                    </p>
                                </div>
                                <div
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#111827] dark:text-white shadow-sm"
                                    style={{ background: 'linear-gradient(135deg, #D4AF37 0%, #F5C451 100%)' }}
                                >
                                    <Calendar className="h-5 w-5" />
                                </div>
                            </div>
                        </div>

                        <div
                            style={{ animationDelay: '60ms' }}
                            className="group relative overflow-hidden rounded-[20px] border border-stone-200/80 bg-gradient-to-br from-emerald-50/60 via-white to-white p-5 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60 animate-erp-fade-up"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#6B7280] dark:text-slate-400">
                                        Class &amp; Section
                                    </p>
                                    <p className="mt-2 text-xl font-bold text-emerald-800">
                                        {enrollment.school_class?.name} — Section {enrollment.section?.name}
                                    </p>
                                </div>
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#10B981] to-emerald-600 text-white shadow-sm">
                                    <GraduationCap className="h-5 w-5" />
                                </div>
                            </div>
                        </div>

                        <div
                            style={{ animationDelay: '120ms' }}
                            className="group relative overflow-hidden rounded-[20px] border border-stone-200/80 bg-gradient-to-br from-indigo-50/60 via-white to-white p-5 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60 animate-erp-fade-up"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#6B7280] dark:text-slate-400">
                                        Class Teacher
                                    </p>
                                    <p className="mt-2 text-xl font-bold text-[#1F2937] dark:text-white">
                                        {classTeacher?.teacher?.name || 'Not assigned'}
                                    </p>
                                </div>
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#111827] text-[#F5C451] shadow-sm">
                                    <UserCheck className="h-5 w-5" />
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Subjects & Teachers Grid */}
                    <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
                        {/* My Subjects */}
                        <div
                            style={{ animationDelay: '180ms' }}
                            className="rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] overflow-hidden animate-erp-fade-up"
                        >
                            <div className="px-5 sm:px-6 py-4 border-b border-stone-100 dark:border-slate-800 flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 border border-[#D4AF37]/30 text-[#A67C00]">
                                        <BookOpen className="h-4 w-4" />
                                    </div>
                                    <h2 className="text-base font-bold text-[#1F2937] dark:text-white">
                                        My Subjects ({subjects.length})
                                    </h2>
                                </div>
                            </div>

                            <div className="divide-y divide-stone-100 dark:divide-slate-800">
                                {subjects.length === 0 ? (
                                    <div className="p-6">
                                        <StudentEmptyState
                                            icon={BookOpen}
                                            title="No subjects mapped to your class yet."
                                        />
                                    </div>
                                ) : (
                                    subjects.map((cs) => (
                                        <div
                                            key={cs.id}
                                            className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3 hover:bg-amber-50/25 transition-colors"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-[#1F2937] dark:text-white truncate">
                                                    {cs.subject?.name}
                                                </p>
                                                <p className="text-xs text-[#6B7280] dark:text-slate-400 mt-0.5">
                                                    {cs.subject?.code} · {cs.weekly_periods} periods/week
                                                </p>
                                            </div>
                                            <span
                                                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold shrink-0 ${
                                                    cs.is_compulsory
                                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                        : 'border-[#D4AF37]/35 bg-amber-50 text-[#A67C00]'
                                                }`}
                                            >
                                                {cs.is_compulsory ? 'Compulsory' : 'Elective'}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Subject Teachers */}
                        <div
                            style={{ animationDelay: '240ms' }}
                            className="rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] overflow-hidden animate-erp-fade-up"
                        >
                            <div className="px-5 sm:px-6 py-4 border-b border-stone-100 dark:border-slate-800 flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111827] text-[#F5C451]">
                                        <Users className="h-4 w-4" />
                                    </div>
                                    <h2 className="text-base font-bold text-[#1F2937] dark:text-white">
                                        Subject Teachers ({teachers.length})
                                    </h2>
                                </div>
                            </div>

                            <div className="divide-y divide-stone-100 dark:divide-slate-800">
                                {teachers.length === 0 ? (
                                    <div className="p-6">
                                        <StudentEmptyState
                                            icon={Users}
                                            title="No subject teachers assigned yet."
                                        />
                                    </div>
                                ) : (
                                    teachers.map((ta) => (
                                        <div
                                            key={ta.id}
                                            className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3 hover:bg-stone-50/70 transition-colors"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-[#1F2937] dark:text-white truncate">
                                                    {ta.teacher?.name}
                                                </p>
                                                <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate mt-0.5">
                                                    {ta.teacher?.email}
                                                </p>
                                            </div>
                                            <span className="rounded-lg border border-[#D4AF37]/35 bg-amber-50/80 px-2.5 py-1 text-xs font-semibold text-[#A67C00] shrink-0">
                                                {ta.subject?.name}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </section>
                </>
            )}
        </StudentLayout>
    );
}
