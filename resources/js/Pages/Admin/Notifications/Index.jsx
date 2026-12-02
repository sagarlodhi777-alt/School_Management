import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Bell, Plus, Trash2, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Pagination from '../../../Components/UI/Pagination';

export default function AdminNotifications({ notifications, classes }) {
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
                <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-[#0b1736] px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-900">
                    <Plus className="h-4 w-4" />
                    <span>Send Notification</span>
                </button>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="divide-y divide-slate-100">
                    {notifications.data.length === 0 ? (
                        <div className="p-12 text-center text-sm text-slate-500">
                            <Bell className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                            No notifications sent yet.
                        </div>
                    ) : (
                        notifications.data.map((n) => (
                            <div key={n.id} className="p-5 flex items-start justify-between gap-4">
                                <div>
                                    <div className="flex items-center gap-2 text-xs">
                                        <span className="rounded-md bg-blue-50 border border-blue-200 px-2 py-0.5 font-semibold uppercase text-blue-800">{n.category}</span>
                                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium capitalize text-slate-700">
                                            Target: {n.target_audience === 'class' ? `${n.school_class?.name} ${n.section ? `(${n.section.name})` : ''}` : n.target_audience}
                                        </span>
                                    </div>
                                    <h3 className="mt-2 font-bold text-slate-900">{n.title}</h3>
                                    <p className="mt-1 text-sm text-slate-600 whitespace-pre-line">{n.message}</p>
                                </div>
                                <button type="button" onClick={() => router.delete(`/admin/notifications/${n.id}`)} className="text-rose-600 hover:text-rose-800 p-1">
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        ))
                    )}
                </div>
                <Pagination links={notifications.links} meta={notifications} />
            </div>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setOpen(false)} />
                    <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <h3 className="text-base font-bold text-slate-900">Send Notification</h3>
                            <button type="button" onClick={() => setOpen(false)}><X className="h-5 w-5 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); post('/admin/notifications', { onSuccess: () => { reset(); setOpen(false); } }); }} className="mt-4 space-y-3">
                            <input type="text" placeholder="Title" value={data.title} onChange={(e) => setData('title', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            {errors.title && <p className="text-xs text-rose-600">{errors.title}</p>}
                            <div className="grid grid-cols-2 gap-3">
                                <select value={data.category} onChange={(e) => setData('category', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    <option value="general">General</option>
                                    <option value="exam">Examination</option>
                                    <option value="homework">Homework</option>
                                    <option value="attendance">Attendance</option>
                                    <option value="fee">Fee</option>
                                </select>
                                <select value={data.target_audience} onChange={(e) => setData('target_audience', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    <option value="all">All (Students &amp; Teachers)</option>
                                    <option value="students">All Students</option>
                                    <option value="teachers">All Teachers</option>
                                    <option value="class">Specific Class</option>
                                </select>
                            </div>
                            {data.target_audience === 'class' && (
                                <div className="grid grid-cols-2 gap-3">
                                    <select value={data.school_class_id} onChange={(e) => setData({ ...data, school_class_id: e.target.value, section_id: '' })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                        <option value="">Select Class</option>
                                        {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                    <select value={data.section_id} onChange={(e) => setData('section_id', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                        <option value="">All Sections</option>
                                        {sections.map((s) => <option key={s.id} value={s.id}>Section {s.name}</option>)}
                                    </select>
                                </div>
                            )}
                            <textarea rows={4} placeholder="Notification message..." value={data.message} onChange={(e) => setData('message', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            {errors.message && <p className="text-xs text-rose-600">{errors.message}</p>}
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
                                <button type="submit" disabled={processing} className="rounded-xl bg-[#0b1736] px-4 py-2 text-xs font-semibold text-white">Broadcast</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}

