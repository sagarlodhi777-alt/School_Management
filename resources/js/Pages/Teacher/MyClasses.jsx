import { Link } from '@inertiajs/react';
import { BookOpen, Eye, School, Users } from 'lucide-react';
import TeacherLayout from '../../Layouts/TeacherLayout';
import Card, { CardHeader } from '../../Components/UI/Card';
import DataTable from '../../Components/UI/DataTable';
import EmptyState from '../../Components/UI/EmptyState';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function MyClasses({ subjectAssignments, classTeacherAssignments, enrollments }) {
    return (
        <TeacherLayout title="My Classes & Students" subtitle="View your assigned classes, sections, subjects, and enrolled students">
            <div className="grid lg:grid-cols-2 gap-6">
                <Card padding="p-6">
                    <CardHeader
                        icon={School}
                        iconClassName="bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-400 border-violet-100 dark:border-violet-900"
                        title="Class Teacher Responsibilities"
                        subtitle={`${classTeacherAssignments.length} assigned section(s)`}
                    />
                    <div className="mt-4 space-y-2.5">
                        {classTeacherAssignments.length === 0 ? (
                            <p className="text-sm text-slate-500 dark:text-slate-400">Not assigned as class teacher for any section.</p>
                        ) : (
                            classTeacherAssignments.map((item) => (
                                <div key={item.id} className="flex items-center justify-between rounded-xl bg-violet-50/70 dark:bg-violet-950/30 border border-violet-100 dark:border-violet-900/60 px-4 py-3 text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">{item.school_class?.name} — Section {item.section?.name}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">{item.academic_year?.name}</p>
                                    </div>
                                    <span className="rounded-full bg-violet-700 px-2.5 py-0.5 text-[11px] font-semibold text-white">Class Teacher</span>
                                </div>
                            ))
                        )}
                    </div>
                </Card>

                <Card padding="p-6">
                    <CardHeader
                        icon={BookOpen}
                        iconClassName="bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900"
                        title="Assigned Subjects"
                        subtitle={`${subjectAssignments.length} active subject assignment(s)`}
                    />
                    <div className="mt-4 space-y-2.5">
                        {subjectAssignments.length === 0 ? (
                            <p className="text-sm text-slate-500 dark:text-slate-400">No subjects assigned yet.</p>
                        ) : (
                            subjectAssignments.map((item) => (
                                <div key={item.id} className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 px-4 py-3 text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">
                                            {item.subject?.name} <span className="font-mono text-xs text-slate-400">({item.subject?.code})</span>
                                        </p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {item.school_class?.name} — Section {item.section?.name} · {item.academic_year?.name}
                                        </p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </Card>
            </div>

            <div className="space-y-3">
                <div className="flex items-center gap-2 px-1">
                    <Users className="h-4 w-4 text-violet-700 dark:text-violet-400" />
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        Students in My Assigned Classes ({enrollments.length})
                    </h2>
                </div>

                <DataTable
                    columns={[
                        { key: 'student', label: 'Student' },
                        { key: 'admission', label: 'Admission No' },
                        { key: 'class', label: 'Class & Section' },
                        { key: 'roll', label: 'Roll No' },
                        { key: 'status', label: 'Status' },
                        { key: 'profile', label: 'Profile', className: 'text-right' },
                    ]}
                    isEmpty={enrollments.length === 0}
                    emptyState={
                        <EmptyState
                            icon={Users}
                            accent="violet"
                            title="No students enrolled"
                            description="No students are enrolled in your assigned classes yet."
                        />
                    }
                >
                    {enrollments.map((enr) => (
                        <tr key={enr.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                            <td className="px-4 py-3.5">
                                <p className="font-semibold text-slate-900 dark:text-white">{enr.student?.name}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{enr.student?.email}</p>
                            </td>
                            <td className="px-4 py-3.5 font-mono text-xs text-slate-700 dark:text-slate-300">{enr.student?.admission_no}</td>
                            <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">{enr.school_class?.name} - {enr.section?.name}</td>
                            <td className="px-4 py-3.5 text-slate-600 dark:text-slate-400">{enr.roll_number || '—'}</td>
                            <td className="px-4 py-3.5"><StatusBadge status={enr.student?.status} /></td>
                            <td className="px-4 py-3.5 text-right">
                                <Link
                                    href={`/teacher/students/${enr.student?.id}`}
                                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-violet-50 dark:hover:bg-violet-950/50 hover:text-violet-700 dark:hover:text-violet-400 transition-colors"
                                >
                                    <Eye className="h-3.5 w-3.5" />
                                    <span>View</span>
                                </Link>
                            </td>
                        </tr>
                    ))}
                </DataTable>
            </div>
        </TeacherLayout>
    );
}
