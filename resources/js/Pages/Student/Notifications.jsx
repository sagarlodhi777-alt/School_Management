import { Bell } from 'lucide-react';
import StudentLayout from '../../Layouts/StudentLayout';
import Pagination from '../../Components/UI/Pagination';
import StudentEmptyState from '../../Components/Student/StudentEmptyState';

export default function StudentNotifications({ notifications }) {
    return (
        <StudentLayout
            title="Notifications"
            subtitle="School announcements, exam updates, homework & fee alerts"
        >
            <div className="rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] overflow-hidden animate-erp-fade-up">
                <div className="px-5 sm:px-6 py-4 border-b border-stone-100 dark:border-slate-800 flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111827] text-[#F5C451]">
                        <Bell className="h-4 w-4" />
                    </div>
                    <div>
                        <h2 className="text-base font-bold text-[#1F2937] dark:text-white">All Notifications</h2>
                        <p className="text-xs text-[#6B7280] dark:text-slate-400">Updates from school administration &amp; faculty</p>
                    </div>
                </div>

                <div className="divide-y divide-stone-100 dark:divide-slate-800">
                    {notifications.data.length === 0 ? (
                        <div className="p-6">
                            <StudentEmptyState
                                icon={Bell}
                                title="No notifications at this time."
                                description="School announcements, exam updates, and fee alerts will appear here."
                            />
                        </div>
                    ) : (
                        notifications.data.map((n) => (
                            <article
                                key={n.id}
                                className="px-5 sm:px-6 py-5 hover:bg-amber-50/20 transition-colors"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/30 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#A67C00]">
                                        <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
                                        {n.category}
                                    </span>
                                    {n.published_at && (
                                        <span className="text-xs text-[#6B7280] dark:text-slate-400">
                                            {String(n.published_at).slice(0, 10)}
                                        </span>
                                    )}
                                </div>
                                <h3 className="mt-2.5 text-base font-bold text-[#1F2937] dark:text-white">
                                    {n.title}
                                </h3>
                                <p className="mt-1.5 text-sm text-[#6B7280] dark:text-slate-400 whitespace-pre-line leading-relaxed">
                                    {n.message}
                                </p>
                            </article>
                        ))
                    )}
                </div>

                <Pagination links={notifications.links} meta={notifications} />
            </div>
        </StudentLayout>
    );
}
