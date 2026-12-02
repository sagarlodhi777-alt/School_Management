import { Bell } from 'lucide-react';
import TeacherLayout from '../../Layouts/TeacherLayout';
import Pagination from '../../Components/UI/Pagination';

export default function TeacherNotifications({ notifications }) {
    return (
        <TeacherLayout title="Notifications" subtitle="School announcements, exam alerts, and faculty notices">
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="divide-y divide-slate-100">
                    {notifications.data.length === 0 ? (
                        <div className="p-12 text-center text-sm text-slate-500">
                            <Bell className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                            No notifications at this time.
                        </div>
                    ) : (
                        notifications.data.map((n) => (
                            <div key={n.id} className="p-5">
                                <span className="rounded-md bg-purple-50 border border-purple-200 px-2 py-0.5 text-[11px] font-semibold uppercase text-purple-800">{n.category}</span>
                                <h3 className="mt-2 font-bold text-slate-900">{n.title}</h3>
                                <p className="mt-1 text-sm text-slate-600 whitespace-pre-line">{n.message}</p>
                            </div>
                        ))
                    )}
                </div>
                <Pagination links={notifications.links} meta={notifications} />
            </div>
        </TeacherLayout>
    );
}

