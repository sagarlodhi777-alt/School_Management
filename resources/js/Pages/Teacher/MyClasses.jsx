import { Link } from '@inertiajs/react';
import { BookOpen, Eye, School, Users } from 'lucide-react';
import TeacherLayout from '../../Layouts/TeacherLayout';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function MyClasses({ subjectAssignments, classTeacherAssignments, enrollments }) {
    return (
        <TeacherLayout title="My Classes & Students" subtitle="View your assigned classes, sections, subjects, and enrolled students">
            <div className="grid lg:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                        <School className="h-4 w-4 text-purple-700" />
                        <h2 className="text-base font-bold text-slate-900">Class Teacher Responsibilities</h2>
                    </div>
                    <div className="mt-4 space-y-2">
                        {classTeacherAssignments.length === 0 ? (
                            <p className="text-sm text-slate-500">Not assigned as class teacher for any section.</p>
                        ) : (
                            classTeacherAssignments.map((item) => (
                                <div key={item.id} className="flex items-center justify-between rounded-xl bg-purple-50/70 border border-purple-100 px-4 py-3 text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900">{item.school_class?.name} — Section {item.section?.name}</p>
                                        <p className="text-xs text-slate-500">{item.academic_year?.name}</p>
                                    </div>
                                    <span className="rounded-full bg-purple-700 px-2.5 py-0.5 text-[11px] font-semibold text-white">Class Teacher</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                        <BookOpen className="h-4 w-4 text-purple-700" />
                        <h2 className="text-base font-bold text-slate-900">Assigned Subjects</h2>
                    </div>
                    <div className="mt-4 space-y-2">
                        {subjectAssignments.length === 0 ? (
                            <p className="text-sm text-slate-500">No subjects assigned yet.</p>
                        ) : (
                            subjectAssignments.map((item) => (
                                <div key={item.id} className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900">{item.subject?.name} <span className="font-mono text-xs text-slate-400">({item.subject?.code})</span></p>
                                        <p className="text-xs text-slate-500">{item.school_class?.name} — Section {item.section?.name} · {item.academic_year?.name}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
                    <Users className="h-4 w-4 text-purple-700" />
                    <h2 className="text-base font-bold text-slate-900">Students in My Assigned Classes ({enrollments.length})</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3.5">Student</th>
                                <th className="px-5 py-3.5">Admission No</th>
                                <th className="px-5 py-3.5">Class & Section</th>
                                <th className="px-5 py-3.5">Roll No</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Profile</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {enrollments.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-5 py-10 text-center text-slate-500">No students enrolled in your assigned classes yet.</td>
                                </tr>
                            ) : (
                                enrollments.map((enr) => (
                                    <tr key={enr.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-3.5">
                                            <p className="font-semibold text-slate-900">{enr.student?.name}</p>
                                            <p className="text-xs text-slate-500">{enr.student?.email}</p>
                                        </td>
                                        <td className="px-5 py-3.5 font-mono text-xs text-slate-700">{enr.student?.admission_no}</td>
                                        <td className="px-5 py-3.5 text-slate-700">{enr.school_class?.name} - {enr.section?.name}</td>
                                        <td className="px-5 py-3.5 text-slate-600">{enr.roll_number || '—'}</td>
                                        <td className="px-5 py-3.5"><StatusBadge status={enr.student?.status} /></td>
                                        <td className="px-5 py-3.5 text-right">
                                            <Link href={`/teacher/students/${enr.student?.id}`} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                                                <Eye className="h-3.5 w-3.5" />
                                                <span>View</span>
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

