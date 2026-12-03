import { router } from '@inertiajs/react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import ParentLayout from '../../Layouts/ParentLayout';
import Button from '../../Components/UI/Button';
import Card from '../../Components/UI/Card';
import EmptyState from '../../Components/UI/EmptyState';
import Pagination from '../../Components/UI/Pagination';

export default function ParentNotifications({ notifications, unreadCount = 0, filters }) {
    const markRead = (id) => {
        router.post(`/parent/notifications/${id}/read`);
    };

    const markAllRead = () => {
        router.post('/parent/notifications/read-all');
    };

    const filterCategory = (cat) => {
        router.get('/parent/notifications', { category: cat || undefined }, { preserveState: true, replace: true });
    };

    return (
        <ParentLayout
            title="Notification Center"
            subtitle={`${unreadCount} unread notification(s)`}
            actions={
                unreadCount > 0 && (
                    <Button variant="gold" size="sm" icon={CheckCheck} onClick={markAllRead}>
                        Mark All as Read
                    </Button>
                )
            }
        >
            <Card padding="p-4" className="flex flex-wrap items-center gap-3">
                <select
                    value={filters?.category || ''}
                    onChange={(e) => filterCategory(e.target.value)}
                    className="erp-input w-full sm:w-52"
                >
                    <option value="">All Categories</option>
                    <option value="general">General</option>
                    <option value="announcement">Announcement</option>
                    <option value="exam">Examination</option>
                    <option value="fee">Fee Reminder</option>
                    <option value="event">Event</option>
                    <option value="holiday">Holiday</option>
                </select>
            </Card>

            <Card>
                {notifications.data.length === 0 ? (
                    <EmptyState
                        icon={Bell}
                        accent="gold"
                        title="No notifications"
                        description="School alerts, fee reminders, and exam notices will appear here."
                    />
                ) : (
                    <div className="divide-y divide-stone-100 dark:divide-slate-800">
                        {notifications.data.map((n) => (
                            <div
                                key={n.id}
                                className={`p-5 flex flex-wrap items-start justify-between gap-4 transition-colors ${
                                    !n.is_read ? 'bg-amber-50/40 dark:bg-amber-950/15' : ''
                                }`}
                            >
                                <div className="space-y-1 max-w-2xl">
                                    <div className="flex items-center gap-2">
                                        <span className="rounded-md bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 px-2 py-0.5 text-[11px] font-semibold uppercase text-amber-800 dark:text-amber-300">
                                            {n.category}
                                        </span>
                                        {!n.is_read && (
                                            <span className="inline-flex h-2 w-2 rounded-full bg-amber-500" title="Unread" />
                                        )}
                                    </div>
                                    <h3 className="font-bold text-slate-900 dark:text-white">{n.title}</h3>
                                    <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line">{n.message}</p>
                                </div>

                                {!n.is_read && (
                                    <Button variant="secondary" size="sm" icon={Check} onClick={() => markRead(n.id)}>
                                        Mark Read
                                    </Button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
                <Pagination links={notifications.links} meta={notifications} />
            </Card>
        </ParentLayout>
    );
}
