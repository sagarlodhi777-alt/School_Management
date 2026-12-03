import { Link } from '@inertiajs/react';
import { ArrowLeft, Download, FileText, GraduationCap, Shield, UserCheck } from 'lucide-react';
import ParentLayout from '../../Layouts/ParentLayout';
import ChildSwitcher from '../../Components/Parent/ChildSwitcher';
import Card, { CardHeader } from '../../Components/UI/Card';
import EmptyState from '../../Components/UI/EmptyState';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function ParentChildProfile({ children = [], activeChild }) {
    const enr = activeChild?.current_enrollment;

    return (
        <ParentLayout
            title={activeChild ? activeChild.name : 'Student Profile'}
            subtitle={activeChild ? `Admission No: ${activeChild.admission_no || '—'}` : 'Student details'}
            actions={
                <Link
                    href="/parent/children"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>All Children</span>
                </Link>
            }
        >
            <ChildSwitcher childrenList={children} activeChild={activeChild} baseUrl="/parent/profile" />

            {!activeChild ? (
                <Card>
                    <EmptyState icon={UserCheck} accent="gold" title="No student selected" description="No linked student profile is available." />
                </Card>
            ) : (
                <div className="space-y-6">
                    <Card padding="p-6">
                        <CardHeader
                            icon={UserCheck}
                            iconClassName="bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900"
                            title="Personal Information"
                            subtitle="Read-only verified student record"
                            action={<StatusBadge status={activeChild.status} />}
                        />
                        <dl className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3.5">
                                <dt className="text-xs text-slate-500 dark:text-slate-400">Full Name</dt>
                                <dd className="mt-1 font-semibold text-slate-900 dark:text-white">{activeChild.name}</dd>
                            </div>
                            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3.5">
                                <dt className="text-xs text-slate-500 dark:text-slate-400">Admission Number</dt>
                                <dd className="mt-1 font-mono text-slate-900 dark:text-white">{activeChild.admission_no || '—'}</dd>
                            </div>
                            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3.5">
                                <dt className="text-xs text-slate-500 dark:text-slate-400">Date of Birth</dt>
                                <dd className="mt-1 font-medium text-slate-900 dark:text-white">{activeChild.date_of_birth || '—'}</dd>
                            </div>
                            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3.5">
                                <dt className="text-xs text-slate-500 dark:text-slate-400">Gender</dt>
                                <dd className="mt-1 capitalize font-medium text-slate-900 dark:text-white">{activeChild.gender || '—'}</dd>
                            </div>
                            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3.5">
                                <dt className="text-xs text-slate-500 dark:text-slate-400">Email</dt>
                                <dd className="mt-1 font-medium text-slate-900 dark:text-white">{activeChild.email}</dd>
                            </div>
                            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3.5">
                                <dt className="text-xs text-slate-500 dark:text-slate-400">Phone</dt>
                                <dd className="mt-1 font-medium text-slate-900 dark:text-white">{activeChild.phone || '—'}</dd>
                            </div>
                        </dl>
                    </Card>

                    <div className="grid lg:grid-cols-2 gap-6">
                        <Card padding="p-6">
                            <CardHeader
                                icon={GraduationCap}
                                iconClassName="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900"
                                title="Academic Information"
                                subtitle="Current enrollment details"
                            />
                            <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <dt className="text-xs text-slate-500 dark:text-slate-400">Academic Year</dt>
                                    <dd className="mt-1 font-semibold text-slate-900 dark:text-white">{enr?.academic_year?.name || '—'}</dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-slate-500 dark:text-slate-400">Admission Date</dt>
                                    <dd className="mt-1 font-medium text-slate-900 dark:text-white">{activeChild.admission_date || '—'}</dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-slate-500 dark:text-slate-400">Class</dt>
                                    <dd className="mt-1 font-semibold text-slate-900 dark:text-white">{enr?.school_class?.name || '—'}</dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-slate-500 dark:text-slate-400">Section</dt>
                                    <dd className="mt-1 font-semibold text-slate-900 dark:text-white">{enr?.section?.name || '—'}</dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-slate-500 dark:text-slate-400">Roll Number</dt>
                                    <dd className="mt-1 font-mono font-semibold text-slate-900 dark:text-white">{enr?.roll_number || '—'}</dd>
                                </div>
                            </dl>
                        </Card>

                        <Card padding="p-6">
                            <CardHeader
                                icon={Shield}
                                iconClassName="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900"
                                title="Guardian Information"
                                subtitle="Authorized relationship details"
                            />
                            <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <dt className="text-xs text-slate-500 dark:text-slate-400">Relationship</dt>
                                    <dd className="mt-1 capitalize font-semibold text-slate-900 dark:text-white">{activeChild.pivot?.relation || activeChild.guardian_relation || 'Guardian'}</dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-slate-500 dark:text-slate-400">Primary Guardian</dt>
                                    <dd className="mt-1 font-medium text-slate-900 dark:text-white">{activeChild.guardian_name || '—'}</dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-slate-500 dark:text-slate-400">Guardian Contact</dt>
                                    <dd className="mt-1 font-medium text-slate-900 dark:text-white">{activeChild.guardian_phone || '—'}</dd>
                                </div>
                                <div>
                                    <dt className="text-xs text-slate-500 dark:text-slate-400">Address</dt>
                                    <dd className="mt-1 font-medium text-slate-900 dark:text-white">{activeChild.address || '—'}</dd>
                                </div>
                            </dl>
                        </Card>
                    </div>

                    {activeChild.documents?.length > 0 && (
                        <Card>
                            <div className="p-5 border-b border-stone-100 dark:border-slate-800">
                                <CardHeader
                                    icon={FileText}
                                    iconClassName="bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900"
                                    title="Student Documents"
                                    subtitle="Verified records on file"
                                />
                            </div>
                            <div className="divide-y divide-stone-100 dark:divide-slate-800">
                                {activeChild.documents.map((doc) => (
                                    <div key={doc.id} className="px-5 py-3.5 flex items-center justify-between text-sm">
                                        <div>
                                            <p className="font-semibold text-slate-900 dark:text-white">{doc.title}</p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">{doc.original_name}</p>
                                        </div>
                                        <a
                                            href={`/parent/documents/${doc.id}/download`}
                                            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                                        >
                                            <Download className="h-3.5 w-3.5" />
                                            <span>Download</span>
                                        </a>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    )}
                </div>
            )}
        </ParentLayout>
    );
}
