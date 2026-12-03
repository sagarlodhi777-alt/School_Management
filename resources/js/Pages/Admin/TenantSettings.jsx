import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Card from '@/Components/UI/Card';
import { Palette, Gauge, LifeBuoy } from 'lucide-react';

export default function TenantSettings({ tenant = {}, usage = {}, tickets = [] }) {
    const brandingForm = useForm({
        name: tenant.name || '',
        email: tenant.email || '',
        phone: tenant.phone || '',
        address: tenant.address || '',
        primary_color: tenant.primary_color || '#4f46e5',
        secondary_color: tenant.secondary_color || '#0f172a',
        logo: null,
    });

    const ticketForm = useForm({
        subject: '',
        category: 'technical',
        priority: 'normal',
        message: '',
    });

    return (
        <AdminLayout title="School Branding, Subscription & Support">
            <Head title="School Branding & Subscription" />

            <div className="space-y-6">
                {/* Resource Limits & Usage */}
                <Card className="p-5">
                    <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Gauge className="h-5 w-5 text-indigo-600" />
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                Subscription Plan &amp; Resource Quotas ({usage.plan_name})
                            </h2>
                        </div>
                        <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-semibold uppercase text-emerald-700">
                            {tenant.status}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="rounded-lg border p-3 dark:border-slate-700">
                            <div className="text-xs text-slate-500">Students Capacity</div>
                            <div className="mt-1 text-lg font-bold">
                                {usage.students_used ?? 0} / {usage.student_limit ?? 0}
                            </div>
                        </div>
                        <div className="rounded-lg border p-3 dark:border-slate-700">
                            <div className="text-xs text-slate-500">Staff Capacity</div>
                            <div className="mt-1 text-lg font-bold">
                                {usage.staff_used ?? 0} / {usage.staff_limit ?? 0}
                            </div>
                        </div>
                        <div className="rounded-lg border p-3 dark:border-slate-700">
                            <div className="text-xs text-slate-500">Storage Used</div>
                            <div className="mt-1 text-lg font-bold">
                                {usage.storage_used_mb ?? 0} MB / {usage.storage_limit_mb ?? 0} MB
                            </div>
                        </div>
                    </div>
                </Card>

                {/* White-Label Branding */}
                <Card className="p-5">
                    <div className="mb-4 flex items-center gap-2">
                        <Palette className="h-5 w-5 text-indigo-600" />
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                            White-Label School Branding
                        </h2>
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            brandingForm.post('/admin/tenant-settings/branding', { forceFormData: true });
                        }}
                        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                    >
                        <input
                            type="text"
                            placeholder="School Name"
                            value={brandingForm.data.name}
                            onChange={(e) => brandingForm.setData('name', e.target.value)}
                            className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                        />
                        <input
                            type="email"
                            placeholder="School Email"
                            value={brandingForm.data.email}
                            onChange={(e) => brandingForm.setData('email', e.target.value)}
                            className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                        />
                        <input
                            type="text"
                            placeholder="Phone"
                            value={brandingForm.data.phone}
                            onChange={(e) => brandingForm.setData('phone', e.target.value)}
                            className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                        />
                        <input
                            type="text"
                            placeholder="Address"
                            value={brandingForm.data.address}
                            onChange={(e) => brandingForm.setData('address', e.target.value)}
                            className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                        />
                        <div className="flex items-center gap-3">
                            <label className="text-xs font-medium">Primary Color</label>
                            <input
                                type="color"
                                value={brandingForm.data.primary_color}
                                onChange={(e) => brandingForm.setData('primary_color', e.target.value)}
                            />
                            <label className="text-xs font-medium">Secondary Color</label>
                            <input
                                type="color"
                                value={brandingForm.data.secondary_color}
                                onChange={(e) => brandingForm.setData('secondary_color', e.target.value)}
                            />
                        </div>
                        <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => brandingForm.setData('logo', e.target.files[0])}
                            className="text-xs"
                        />
                        <div className="sm:col-span-2">
                            <button
                                type="submit"
                                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                            >
                                Save School Branding
                            </button>
                        </div>
                    </form>
                </Card>

                {/* Platform Support Tickets */}
                <Card className="p-5">
                    <div className="mb-4 flex items-center gap-2">
                        <LifeBuoy className="h-5 w-5 text-indigo-600" />
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                            Platform Support Tickets
                        </h2>
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            ticketForm.post('/admin/tenant-settings/support', { onSuccess: () => ticketForm.reset() });
                        }}
                        className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3"
                    >
                        <input
                            type="text"
                            placeholder="Ticket Subject"
                            value={ticketForm.data.subject}
                            onChange={(e) => ticketForm.setData('subject', e.target.value)}
                            className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                            required
                        />
                        <select
                            value={ticketForm.data.priority}
                            onChange={(e) => ticketForm.setData('priority', e.target.value)}
                            className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                        >
                            <option value="low">Low</option>
                            <option value="normal">Normal</option>
                            <option value="high">High</option>
                            <option value="urgent">Urgent</option>
                        </select>
                        <button
                            type="submit"
                            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                        >
                            Submit Ticket
                        </button>
                        <textarea
                            placeholder="Describe your issue..."
                            value={ticketForm.data.message}
                            onChange={(e) => ticketForm.setData('message', e.target.value)}
                            className="sm:col-span-3 rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                            rows={2}
                            required
                        />
                    </form>

                    <div className="space-y-2">
                        {tickets.map((t) => (
                            <div key={t.id} className="rounded-lg border p-3 text-sm dark:border-slate-700">
                                <div className="font-semibold">
                                    [{t.ticket_number}] {t.subject}
                                </div>
                                <div className="text-xs text-slate-500">
                                    Status: {t.status} • Priority: {t.priority}
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>
        </AdminLayout>
    );
}
