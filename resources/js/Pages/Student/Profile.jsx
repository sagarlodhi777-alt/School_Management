import { Download, FileText } from 'lucide-react';
import StudentLayout from '../../Layouts/StudentLayout';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function StudentProfile({ student }) {
    const enr = student.current_enrollment;

    return (
        <StudentLayout title="My Profile" subtitle={`Admission No: ${student.admission_no || '—'} · Reg: ${student.registration_number || '—'}`}>
            <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                        <h2 className="text-base font-bold text-slate-900">Personal &amp; Admission Details</h2>
                        <StatusBadge status={student.status} />
                    </div>
                    <dl className="mt-5 grid sm:grid-cols-2 gap-4 text-sm">
                        <div><dt className="text-xs text-slate-500">Full Name</dt><dd className="font-semibold text-slate-900">{student.name}</dd></div>
                        <div><dt className="text-xs text-slate-500">Email</dt><dd className="font-medium text-slate-900">{student.email}</dd></div>
                        <div><dt className="text-xs text-slate-500">Current Class</dt><dd className="font-medium text-slate-900">{enr ? `${enr.school_class?.name} - Section ${enr.section?.name}` : 'Not allocated'}</dd></div>
                        <div><dt className="text-xs text-slate-500">Admission Date</dt><dd className="font-medium text-slate-900">{student.admission_date || '—'}</dd></div>
                        <div><dt className="text-xs text-slate-500">Phone</dt><dd className="font-medium text-slate-900">{student.phone || '—'}</dd></div>
                        <div><dt className="text-xs text-slate-500">Date of Birth</dt><dd className="font-medium text-slate-900">{student.date_of_birth || '—'}</dd></div>
                        <div><dt className="text-xs text-slate-500">Gender</dt><dd className="capitalize font-medium text-slate-900">{student.gender || '—'}</dd></div>
                        <div><dt className="text-xs text-slate-500">Blood Group</dt><dd className="font-medium text-slate-900">{student.blood_group || '—'}</dd></div>
                        <div><dt className="text-xs text-slate-500">Guardian</dt><dd className="font-medium text-slate-900">{student.guardian_name || '—'} {student.guardian_relation ? `(${student.guardian_relation})` : ''}</dd></div>
                        <div><dt className="text-xs text-slate-500">Guardian Phone</dt><dd className="font-medium text-slate-900">{student.guardian_phone || '—'}</dd></div>
                        <div className="sm:col-span-2"><dt className="text-xs text-slate-500">Address</dt><dd className="font-medium text-slate-900">{student.address || '—'}</dd></div>
                    </dl>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h2 className="text-base font-bold text-slate-900 pb-4 border-b border-slate-100">My Documents</h2>
                    <div className="mt-4 space-y-2">
                        {student.documents?.length === 0 ? (
                            <p className="text-sm text-slate-500">No documents uploaded yet.</p>
                        ) : (
                            student.documents.map((doc) => (
                                <div key={doc.id} className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <FileText className="h-4 w-4 text-emerald-700 shrink-0" />
                                        <span className="truncate font-semibold text-slate-800">{doc.title}</span>
                                    </div>
                                    <a href={`/student/documents/${doc.id}/download`} className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline">
                                        <Download className="h-3.5 w-3.5" />
                                        <span>Download</span>
                                    </a>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </StudentLayout>
    );
}

