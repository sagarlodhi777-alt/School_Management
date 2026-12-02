import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import TeacherLayout from '../../Layouts/TeacherLayout';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function TeacherStudentProfile({ student }) {
    const enr = student.current_enrollment;

    return (
        <TeacherLayout
            title={student.name}
            subtitle={`Admission No: ${student.admission_no || '—'}`}
            actions={
                <Link href="/teacher/classes" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back to My Classes</span>
                </Link>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <h2 className="text-base font-bold text-slate-900">Student Profile</h2>
                    <StatusBadge status={student.status} />
                </div>

                <dl className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                    <div><dt className="text-xs text-slate-500">Email</dt><dd className="font-medium text-slate-900">{student.email}</dd></div>
                    <div><dt className="text-xs text-slate-500">Registration No</dt><dd className="font-mono text-slate-900">{student.registration_number || '—'}</dd></div>
                    <div><dt className="text-xs text-slate-500">Class & Section</dt><dd className="font-medium text-slate-900">{enr ? `${enr.school_class?.name} - ${enr.section?.name}` : '—'}</dd></div>
                    <div><dt className="text-xs text-slate-500">Phone</dt><dd className="font-medium text-slate-900">{student.phone || '—'}</dd></div>
                    <div><dt className="text-xs text-slate-500">Gender</dt><dd className="capitalize font-medium text-slate-900">{student.gender || '—'}</dd></div>
                    <div><dt className="text-xs text-slate-500">Date of Birth</dt><dd className="font-medium text-slate-900">{student.date_of_birth || '—'}</dd></div>
                    <div><dt className="text-xs text-slate-500">Guardian</dt><dd className="font-medium text-slate-900">{student.guardian_name || '—'} {student.guardian_relation ? `(${student.guardian_relation})` : ''}</dd></div>
                    <div><dt className="text-xs text-slate-500">Guardian Phone</dt><dd className="font-medium text-slate-900">{student.guardian_phone || '—'}</dd></div>
                    <div><dt className="text-xs text-slate-500">Address</dt><dd className="font-medium text-slate-900">{student.address || '—'}</dd></div>
                </dl>
            </div>
        </TeacherLayout>
    );
}

