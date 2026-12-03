import { Bell } from 'lucide-react';
import TeacherLayout from '../../Layouts/TeacherLayout';
import Card from '../../Components/UI/Card';
import EmptyState from '../../Components/UI/EmptyState';
import Pagination from '../../Components/UI/Pagination';

export default function TeacherNotifications({ notifications }) {
    return (
        <TeacherLayout title="Notifications" subtitle="School announcements, exam alerts, and faculty notices">
            <Card>
                {notifications.data.length === 0 ? (
                    <EmptyState
                        icon={Bell}
                        accent="violet"
                        title="No notifications at this time"
                        description="School announcements and faculty notices will appear here."
                    />
                ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {notifications.data.map((n) => (
                            <div key={n.id} className="p-5 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                                <span className="rounded-md bg-violet-50 dark:bg-violet-950/50 border border-violet-200 dark:border-violet-900 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-violet-800 dark:text-violet-300">
                                    {n.category}
                                </span>
                                <h3 className="mt-2 font-bold text-slate-900 dark:text-white">{n.title}</h3>
                                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line">{n.message}</p>
                            </div>
                        ))}
                    </div>
                )}
                <Pagination links={notifications.links} meta={notifications} />
            </Card>
        </TeacherLayout>
    );
}
