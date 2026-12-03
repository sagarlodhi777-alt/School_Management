import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Bell, Plus, Send, Trash2, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import { Card } from '../../../Components/UI/Card';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import Pagination from '../../../Components/UI/Pagination';

export default function AdminNotifications({ notifications, classes = [] }) {
    const [open, setOpen] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        title: '',
        message: '',
        category: 'general',
        target_audience: 'all',
        school_class_id: '',
        section_id: '',
    });

    const sections = classes.find((c) => String(c.id) === String(data.school_class_id))?.sections || [];

    return (
        <AdminLayout
            title="Notifications"
            subtitle="Broadcast notices to students, teachers, or specific classes"
            actions={
                <Button icon={Plus} onClick={() => setOpen(true)}>
                    Send Notification
                </Button>
            }
        >
            <Card className="overflow-hidden animate-erp-fade-up">
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {notifications.data.length === 0 ? (
                        <div className="p-6">
                            <EmptyState
                                icon={Bell}
                                title="No notifications sent yet."
                                description="Broadcast school announcements to students, teachers, or specific classes."
                            />
                        </div>
                    ) : (
                        notifications.data.map((n) => (
                            <div
                                key={n.id}
                                className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                            >
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 text-xs">
                                        <span className="rounded-full bg-blue-50 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/30 px-2.5 py-0.5 font-semibold uppercase text-blue-700 dark:text-blue-300">
                                            {n.category}
                                        </span>
                                        <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 font-medium capitalize text-slate-700 dark:text-slate-300">
                                            Target: {n.target_audience === 'class' ? `${n.school_class?.name} ${n.section ? `(${n.section.name})` : ''}` : n.target_audience}
                                        </span>
                                    </div>
                                    <h3 className="mt-2 font-bold text-slate-900 dark:text-white">{n.title}</h3>
                                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 whitespace-pre-line">{n.message}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => router.delete(`/admin/notifications/${n.id}`)}
                                    aria-label="Delete notification"
                                    className="self-end sm:self-start rounded-lg border border-rose-200 dark:border-rose-500/30 p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        ))
                    )}
                </div>
                <Pagination links={notifications.links} meta={notifications} />
            </Card>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-erp-fade-in">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setOpen(false)} />
                    <div className="relative z-10 w-full max-w-lg rounded-[20px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 animate-erp-fade-up">
                        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Send Notification</h3>
                            <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                post('/admin/notifications', {
                                    onSuccess: () => {
                                        reset();
                                        setOpen(false);
                                    },
                                });
                            }}
                            className="mt-4 space-y-3.5"
                        >
                            <FormField label="Title" required error={errors.title}>
                                <input type="text" placeholder="Notification title" value={data.title} onChange={(e) => setData('title', e.target.value)} className="erp-input" />
                            </FormField>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <FormField label="Category" error={errors.category}>
                                    <select value={data.category} onChange={(e) => setData('category', e.target.value)} className="erp-input">
                                        <option value="general">General</option>
                                        <option value="exam">Examination</option>
                                        <option value="homework">Homework</option>
                                        <option value="attendance">Attendance</option>
                                        <option value="fee">Fee</option>
                                    </select>
                                </FormField>
                                <FormField label="Target Audience" error={errors.target_audience}>
                                    <select value={data.target_audience} onChange={(e) => setData('target_audience', e.target.value)} className="erp-input">
                                        <option value="all">All (Students &amp; Teachers)</option>
                                        <option value="students">All Students</option>
                                        <option value="teachers">All Teachers</option>
                                        <option value="class">Specific Class</option>
                                    </select>
                                </FormField>
                            </div>

                            {data.target_audience === 'class' && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <FormField label="Class" required error={errors.school_class_id}>
                                        <select value={data.school_class_id} onChange={(e) => setData({ ...data, school_class_id: e.target.value, section_id: '' })} className="erp-input">
                                            <option value="">Select Class</option>
                                            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                        </select>
                                    </FormField>
                                    <FormField label="Section" error={errors.section_id}>
                                        <select value={data.section_id} onChange={(e) => setData('section_id', e.target.value)} className="erp-input">
                                            <option value="">All Sections</option>
                                            {sections.map((s) => <option key={s.id} value={s.id}>Section {s.name}</option>)}
                                        </select>
                                    </FormField>
                                </div>
                            )}

                            <FormField label="Message" required error={errors.message}>
                                <textarea rows={4} placeholder="Notification message..." value={data.message} onChange={(e) => setData('message', e.target.value)} className="erp-input" />
                            </FormField>

                            <div className="flex justify-end gap-2 pt-2">
                                <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={processing} icon={Send}>Broadcast</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
