import { Link } from '@inertiajs/react';
import { Award, CalendarCheck2, CreditCard, Eye, GraduationCap, Users } from 'lucide-react';
import ParentLayout from '../../Layouts/ParentLayout';
import Card from '../../Components/UI/Card';
import EmptyState from '../../Components/UI/EmptyState';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function ParentChildren({ children = [], activeChild }) {
    return (
        <ParentLayout
            title="My Children"
            subtitle="View linked student profiles, academic enrollments, and quick module links"
        >
            {children.length === 0 ? (
                <Card>
                    <EmptyState
                        icon={Users}
                        accent="gold"
                        title="No linked children found"
                        description="Contact the school administrator to link your children to your parent account."
                    />
                </Card>
            ) : (
                <div className="grid md:grid-cols-2 gap-6">
                    {children.map((child) => {
                        const enr = child.current_enrollment;
                        const isSelected = activeChild?.id === child.id;
                        return (
                            <Card
                                key={child.id}
                                padding="p-6"
                                className={isSelected ? 'ring-2 ring-amber-400/60' : ''}
                            >
                                <div className="flex items-start justify-between gap-4 pb-4 border-b border-stone-100 dark:border-slate-800">
                                    <div className="flex items-center gap-3.5 min-w-0">
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B1120] to-[#1E293B] text-amber-300 font-bold">
                                            {(child.name || 'S').slice(0, 2).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <h2 className="text-base font-bold text-slate-900 dark:text-white truncate">{child.name}</h2>
                                            <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                                                {child.admission_no} · <span className="capitalize">{child.pivot?.relation || 'Guardian'}</span>
                                            </p>
                                        </div>
                                    </div>
                                    <StatusBadge status={child.status} />
                                </div>

                                <dl className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3">
                                        <dt className="text-slate-500 dark:text-slate-400">Academic Year</dt>
                                        <dd className="mt-1 font-semibold text-slate-900 dark:text-white">{enr?.academic_year?.name || '—'}</dd>
                                    </div>
                                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3">
                                        <dt className="text-slate-500 dark:text-slate-400">Class &amp; Section</dt>
                                        <dd className="mt-1 font-semibold text-slate-900 dark:text-white">
                                            {enr ? `${enr.school_class?.name} - ${enr.section?.name}` : '—'}
                                        </dd>
                                    </div>
                                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3">
                                        <dt className="text-slate-500 dark:text-slate-400">Roll Number</dt>
                                        <dd className="mt-1 font-semibold text-slate-900 dark:text-white">{enr?.roll_number || '—'}</dd>
                                    </div>
                                </dl>

                                <div className="mt-5 pt-4 border-t border-stone-100 dark:border-slate-800 flex flex-wrap gap-2">
                                    <Link
                                        href={`/parent/profile/${child.id}`}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0B1120] to-[#1E293B] px-3.5 py-2 text-xs font-semibold text-amber-300 hover:from-[#111827] hover:to-[#334155]"
                                    >
                                        <Eye className="h-3.5 w-3.5" />
                                        <span>Full Profile</span>
                                    </Link>
                                    <Link
                                        href={`/parent/attendance?student_id=${child.id}`}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                                    >
                                        <CalendarCheck2 className="h-3.5 w-3.5" />
                                        <span>Attendance</span>
                                    </Link>
                                    <Link
                                        href={`/parent/exams?student_id=${child.id}`}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                                    >
                                        <Award className="h-3.5 w-3.5" />
                                        <span>Results</span>
                                    </Link>
                                    <Link
                                        href={`/parent/fees?student_id=${child.id}`}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                                    >
                                        <CreditCard className="h-3.5 w-3.5" />
                                        <span>Fees</span>
                                    </Link>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}
        </ParentLayout>
    );
}
