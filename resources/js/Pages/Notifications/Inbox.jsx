import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Bell, Check, CheckCheck, Search, Trash2 } from 'lucide-react';
import AdminLayout from '../../Layouts/AdminLayout';
import TeacherLayout from '../../Layouts/TeacherLayout';
import StudentLayout from '../../Layouts/StudentLayout';
import ParentLayout from '../../Layouts/ParentLayout';
import AccountantLayout from '../../Layouts/AccountantLayout';
import Button from '../../Components/UI/Button';
import Card, { CardHeader } from '../../Components/UI/Card';
import EmptyState from '../../Components/UI/EmptyState';
import Pagination from '../../Components/UI/Pagination';

const LAYOUTS = {
    admin: AdminLayout,
    teacher: TeacherLayout,
    student: StudentLayout,
    parent: ParentLayout,
    accountant: AccountantLayout,
};

export default function NotificationInbox({ panel, notifications, preferences = {}, categories = [], filters }) {
    const Layout = LAYOUTS[panel] || AdminLayout;
    const [search, setSearch] = useState(filters?.search || '');
    const [category, setCategory] = useState(filters?.category || '');

    const togglePref = (cat, field, currentVal) => {
        const pref = preferences[cat] || { in_app_enabled: true, email_enabled: false, sms_enabled: false, whatsapp_enabled: false };
        router.post('/notifications/preferences', {
            category: cat,
            in_app_enabled: field === 'in_app_enabled' ? !currentVal : pref.in_app_enabled,
            email_enabled: field === 'email_enabled' ? !currentVal : pref.email_enabled,
            sms_enabled: field === 'sms_enabled' ? !currentVal : pref.sms_enabled,
            whatsapp_enabled: field === 'whatsapp_enabled' ? !currentVal : pref.whatsapp_enabled,
        }, { preserveScroll: true });
    };

    return (
        <Layout
            title="Notification Inbox"
            subtitle="Your personal notifications, alerts, and channel preferences"
            actions={
                <Button size="sm" icon={CheckCheck} onClick={() => router.post('/notifications/read-all')}>
                    Mark All Read
                </Button>
            }
        >
            <Card padding="p-4" className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            router.get('/notifications/inbox', { search: e.target.value || undefined, category: category || undefined }, { preserveState: true, replace: true });
                        }}
                        placeholder="Search notifications..."
                        className="erp-input pl-10"
                    />
                </div>
                <select
                    value={category}
                    onChange={(e) => {
                        setCategory(e.target.value);
                        router.get('/notifications/inbox', { search: search || undefined, category: e.target.value || undefined }, { preserveState: true, replace: true });
                    }}
                    className="erp-input w-44"
                >
                    <option value="">All Categories</option>
                    {categories.map((c) => <option key={c} value={c} className="capitalize">{c}</option>)}
                </select>
            </Card>

            <div className="grid lg:grid-cols-12 gap-6">
                <Card className="lg:col-span-8">
                    {notifications.data.length === 0 ? (
                        <EmptyState icon={Bell} title="No notifications" description="You're all caught up!" />
                    ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {notifications.data.map((n) => (
                                <div key={n.id} className={`p-5 flex items-start justify-between gap-4 ${!n.is_read ? 'bg-blue-50/40 dark:bg-blue-950/15' : ''}`}>
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300">
                                                {n.category} · {n.priority}
                                            </span>
                                            {!n.is_read && <span className="h-2 w-2 rounded-full bg-blue-600" />}
                                        </div>
                                        <h3 className="font-bold text-slate-900 dark:text-white">{n.title}</h3>
                                        <p className="text-sm text-slate-600 dark:text-slate-300">{n.message}</p>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => router.post(`/notifications/${n.id}/${n.is_read ? 'unread' : 'read'}`)}
                                            className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-xs text-slate-600 dark:text-slate-300"
                                            title={n.is_read ? 'Mark unread' : 'Mark read'}
                                        >
                                            <Check className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => router.delete(`/notifications/${n.id}`)}
                                            className="rounded-lg border border-rose-200 dark:border-rose-900 p-1.5 text-rose-600"
                                            title="Delete"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    <Pagination links={notifications.links} meta={notifications} />
                </Card>

                <Card className="lg:col-span-4" padding="p-5">
                    <CardHeader title="Channel Preferences" subtitle="Customize optional alerts" />
                    <div className="mt-4 space-y-3 text-xs">
                        {categories.map((cat) => {
                            const pref = preferences[cat] || { in_app_enabled: true, email_enabled: false };
                            return (
                                <div key={cat} className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
                                    <span className="capitalize font-semibold text-slate-700 dark:text-slate-200">{cat}</span>
                                    <div className="flex items-center gap-3">
                                        <label className="flex items-center gap-1">
                                            <input type="checkbox" checked={Boolean(pref.in_app_enabled)} onChange={() => togglePref(cat, 'in_app_enabled', Boolean(pref.in_app_enabled))} />
                                            In-App
                                        </label>
                                        <label className="flex items-center gap-1">
                                            <input type="checkbox" checked={Boolean(pref.email_enabled)} onChange={() => togglePref(cat, 'email_enabled', Boolean(pref.email_enabled))} />
                                            Email
                                        </label>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </Card>
            </div>
        </Layout>
    );
}
