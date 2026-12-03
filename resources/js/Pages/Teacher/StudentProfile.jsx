import { Link } from '@inertiajs/react';
import { ArrowLeft, UserCheck } from 'lucide-react';
import TeacherLayout from '../../Layouts/TeacherLayout';
import Card, { CardHeader } from '../../Components/UI/Card';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function TeacherStudentProfile({ student }) {
    const enr = student.current_enrollment;

    return (
        <TeacherLayout
            title={student.name}
            subtitle={`Admission No: ${student.admission_no || '—'}`}
            actions={
                <Link
                    href="/teacher/classes"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back to My Classes</span>
                </Link>
            }
        >
            <Card padding="p-6">
                <CardHeader
                    icon={UserCheck}
                    iconClassName="bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-400 border-violet-100 dark:border-violet-900"
                    title="Student Profile"
                    subtitle={enr ? `${enr.school_class?.name} - Section ${enr.section?.name}` : 'Academic Details'}
                    action={<StatusBadge status={student.status} />}
                />

                <dl className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                    <div className="rounded-xl bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
                        <dt className="text-xs text-slate-500 dark:text-slate-400">Email</dt>
                        <dd className="mt-1 font-medium text-slate-900 dark:text-white">{student.email}</dd>
                    </div>
                    <div className="rounded-xl bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
                        <dt className="text-xs text-slate-500 dark:text-slate-400">Registration No</dt>
                        <dd className="mt-1 font-mono text-slate-900 dark:text-white">{student.registration_number || '—'}</dd>
                    </div>
                    <div className="rounded-xl bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
                        <dt className="text-xs text-slate-500 dark:text-slate-400">Class & Section</dt>
                        <dd className="mt-1 font-medium text-slate-900 dark:text-white">{enr ? `${enr.school_class?.name} - ${enr.section?.name}` : '—'}</dd>
                    </div>
                    <div className="rounded-xl bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
                        <dt className="text-xs text-slate-500 dark:text-slate-400">Phone</dt>
                        <dd className="mt-1 font-medium text-slate-900 dark:text-white">{student.phone || '—'}</dd>
                    </div>
                    <div className="rounded-xl bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
                        <dt className="text-xs text-slate-500 dark:text-slate-400">Gender</dt>
                        <dd className="mt-1 capitalize font-medium text-slate-900 dark:text-white">{student.gender || '—'}</dd>
                    </div>
                    <div className="rounded-xl bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
                        <dt className="text-xs text-slate-500 dark:text-slate-400">Date of Birth</dt>
                        <dd className="mt-1 font-medium text-slate-900 dark:text-white">{student.date_of_birth || '—'}</dd>
                    </div>
                    <div className="rounded-xl bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
                        <dt className="text-xs text-slate-500 dark:text-slate-400">Guardian</dt>
                        <dd className="mt-1 font-medium text-slate-900 dark:text-white">{student.guardian_name || '—'} {student.guardian_relation ? `(${student.guardian_relation})` : ''}</dd>
                    </div>
                    <div className="rounded-xl bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
                        <dt className="text-xs text-slate-500 dark:text-slate-400">Guardian Phone</dt>
                        <dd className="mt-1 font-medium text-slate-900 dark:text-white">{student.guardian_phone || '—'}</dd>
                    </div>
                    <div className="rounded-xl bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
                        <dt className="text-xs text-slate-500 dark:text-slate-400">Address</dt>
                        <dd className="mt-1 font-medium text-slate-900 dark:text-white">{student.address || '—'}</dd>
                    </div>
                </dl>
            </Card>
        </TeacherLayout>
    );
}
