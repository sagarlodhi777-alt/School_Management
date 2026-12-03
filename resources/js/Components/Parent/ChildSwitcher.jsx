import { router } from '@inertiajs/react';
import { GraduationCap, Users } from 'lucide-react';

export default function ChildSwitcher({ childrenList = [], activeChild, baseUrl }) {
    if (!childrenList || childrenList.length === 0) {
        return null;
    }

    const handleSelect = (studentId) => {
        router.get(baseUrl, { student_id: studentId }, { preserveState: false, replace: true });
    };

    return (
        <div className="rounded-[20px] border border-amber-200/70 dark:border-amber-900/40 bg-gradient-to-r from-amber-50/70 via-white to-white dark:from-amber-950/20 dark:via-slate-900 dark:to-slate-900 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                <Users className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <span>Viewing Child Profile:</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {childrenList.map((child) => {
                    const selected = activeChild?.id === child.id;
                    const enr = child.current_enrollment;
                    return (
                        <button
                            key={child.id}
                            type="button"
                            onClick={() => handleSelect(child.id)}
                            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                                selected
                                    ? 'bg-gradient-to-r from-[#0B1120] to-[#1E293B] text-amber-300 border border-amber-400/40 shadow-md'
                                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-stone-200 dark:border-slate-700 hover:border-amber-300 dark:hover:border-amber-700'
                            }`}
                        >
                            <GraduationCap className={`h-3.5 w-3.5 ${selected ? 'text-amber-400' : 'text-slate-400'}`} />
                            <span>{child.name}</span>
                            {enr?.school_class?.name && (
                                <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${selected ? 'bg-amber-400/15 text-amber-200' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300'}`}>
                                    {enr.school_class.name}
                                    {enr.section?.name ? `-${enr.section.name}` : ''}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
