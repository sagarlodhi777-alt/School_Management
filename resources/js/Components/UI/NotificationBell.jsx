import { Link, usePage } from '@inertiajs/react';
import { Bell } from 'lucide-react';

export default function NotificationBell({ href = '/notifications/inbox' }) {
    const { unreadNotificationsCount = 0 } = usePage().props;

    return (
        <Link
            href={href}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            title="Notification Inbox"
        >
            <Bell className="h-4 w-4" />
            {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white shadow-xs">
                    {unreadNotificationsCount > 99 ? '99+' : unreadNotificationsCount}
                </span>
            )}
        </Link>
    );
}
