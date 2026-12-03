import {
    Calendar,
    Download,
    Droplets,
    FileText,
    GraduationCap,
    Mail,
    MapPin,
    Phone,
    Shield,
    User,
    Users,
} from 'lucide-react';
import StudentLayout from '../../Layouts/StudentLayout';
import StatusBadge from '../../Components/UI/StatusBadge';
import StudentEmptyState from '../../Components/Student/StudentEmptyState';

function getInitials(name) {
    if (!name) return 'ST';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function StudentProfile({ student }) {
    const enr = student.current_enrollment;

    const profileFields = [
        { label: 'Full Name', value: student.name, icon: User, bold: true },
        { label: 'Email Address', value: student.email, icon: Mail },
        {
            label: 'Current Class',
            value: enr ? `${enr.school_class?.name} – Section ${enr.section?.name}` : 'Not allocated',
            icon: GraduationCap,
        },
        { label: 'Admission Date', value: student.admission_date || '—', icon: Calendar },
        { label: 'Phone', value: student.phone || '—', icon: Phone },
        { label: 'Date of Birth', value: student.date_of_birth || '—', icon: Calendar },
        { label: 'Gender', value: student.gender || '—', icon: User, capitalize: true },
        { label: 'Blood Group', value: student.blood_group || '—', icon: Droplets },
        {
            label: 'Guardian',
            value: `${student.guardian_name || '—'}${student.guardian_relation ? ` (${student.guardian_relation})` : ''}`,
            icon: Users,
        },
        { label: 'Guardian Phone', value: student.guardian_phone || '—', icon: Phone },
    ];

    return (
        <StudentLayout
            title="My Profile"
            subtitle={`Admission No: ${student.admission_no || '—'} · Reg: ${student.registration_number || '—'}`}
        >
            {/* Hero Identity Card */}
            <section className="relative overflow-hidden rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] animate-erp-fade-up">
                <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#D4AF37]/[0.08] blur-2xl" />
                <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                        <div
                            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-bold text-[#111827] dark:text-white shadow-md shadow-amber-500/20"
                            style={{ background: 'linear-gradient(135deg, #D4AF37 0%, #F5C451 100%)' }}
                        >
                            {getInitials(student.name)}
                        </div>
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <h2 className="text-xl font-bold text-[#1F2937] dark:text-white truncate">
                                    {student.name}
                                </h2>
                                <StatusBadge status={student.status} />
                            </div>
                            <p className="mt-1 text-xs sm:text-sm text-[#6B7280] dark:text-slate-400 truncate">
                                {enr
                                    ? `${enr.school_class?.name} – Section ${enr.section?.name}`
                                    : 'Class allocation pending'}
                                {student.admission_no ? ` · Admission #${student.admission_no}` : ''}
                            </p>
                        </div>
                    </div>

                    {student.registration_number && (
                        <div className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/35 bg-amber-50/70 px-3.5 py-2 text-xs font-semibold text-[#A67C00] self-start sm:self-center">
                            <Shield className="h-3.5 w-3.5 text-[#D4AF37]" />
                            <span>Reg: {student.registration_number}</span>
                        </div>
                    )}
                </div>
            </section>

            {/* Details & Documents Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
                {/* Personal & Admission Details */}
                <div
                    style={{ animationDelay: '80ms' }}
                    className="lg:col-span-7 rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] animate-erp-fade-up"
                >
                    <div className="flex items-center justify-between pb-4 border-b border-stone-100 dark:border-slate-800">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 border border-[#D4AF37]/30 text-[#A67C00]">
                                <User className="h-4 w-4" />
                            </div>
                            <h2 className="text-base font-bold text-[#1F2937] dark:text-white">
                                Personal &amp; Admission Details
                            </h2>
                        </div>
                    </div>

                    <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {profileFields.map((field) => {
                            const Icon = field.icon;
                            return (
                                <div
                                    key={field.label}
                                    className="rounded-xl border border-stone-100 bg-[#F8F7F2]/60 px-3.5 py-3"
                                >
                                    <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-slate-400">
                                        <Icon className="h-3 w-3 text-[#D4AF37]" />
                                        <span>{field.label}</span>
                                    </dt>
                                    <dd
                                        className={`mt-1 text-sm text-[#1F2937] dark:text-white break-words ${
                                            field.bold ? 'font-bold' : 'font-medium'
                                        } ${field.capitalize ? 'capitalize' : ''}`}
                                    >
                                        {field.value}
                                    </dd>
                                </div>
                            );
                        })}

                        <div className="sm:col-span-2 rounded-xl border border-stone-100 bg-[#F8F7F2]/60 px-3.5 py-3">
                            <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-slate-400">
                                <MapPin className="h-3 w-3 text-[#D4AF37]" />
                                <span>Address</span>
                            </dt>
                            <dd className="mt-1 text-sm font-medium text-[#1F2937] dark:text-white break-words">
                                {student.address || '—'}
                            </dd>
                        </div>
                    </dl>
                </div>

                {/* My Documents */}
                <div
                    style={{ animationDelay: '140ms' }}
                    className="lg:col-span-5 rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] animate-erp-fade-up"
                >
                    <div className="flex items-center gap-2.5 pb-4 border-b border-stone-100 dark:border-slate-800">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111827] text-[#F5C451]">
                            <FileText className="h-4 w-4" />
                        </div>
                        <div>
                            <h2 className="text-base font-bold text-[#1F2937] dark:text-white">My Documents</h2>
                            <p className="text-xs text-[#6B7280] dark:text-slate-400">Official student records &amp; files</p>
                        </div>
                    </div>

                    <div className="mt-4 space-y-2.5">
                        {!student.documents || student.documents.length === 0 ? (
                            <StudentEmptyState
                                icon={FileText}
                                title="No documents uploaded yet."
                                description="Any student certificates or admission documents uploaded by the school will appear here."
                            />
                        ) : (
                            student.documents.map((doc) => (
                                <div
                                    key={doc.id}
                                    className="flex items-center justify-between gap-3 rounded-xl border border-stone-200/80 bg-stone-50/50 px-4 py-3 hover:bg-amber-50/40 hover:border-[#D4AF37]/40 transition-colors"
                                >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 border border-[#D4AF37]/30 text-[#A67C00]">
                                            <FileText className="h-4 w-4" />
                                        </div>
                                        <span className="truncate text-xs sm:text-sm font-semibold text-[#1F2937] dark:text-white">
                                            {doc.title}
                                        </span>
                                    </div>
                                    <a
                                        href={`/student/documents/${doc.id}/download`}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/35 bg-amber-50/70 px-3 py-1.5 text-xs font-semibold text-[#A67C00] hover:bg-amber-100/70 transition-colors shrink-0"
                                    >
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
