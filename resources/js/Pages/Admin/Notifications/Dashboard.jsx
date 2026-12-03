import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Bell, CheckCircle2, Clock, Mail, MessageSquare, RefreshCw, Send, Settings, Smartphone, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import Card, { CardHeader } from '../../../Components/UI/Card';
import FormField from '../../../Components/UI/FormField';
import MiniBarChart from '../../../Components/UI/MiniBarChart';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function NotificationCenterDashboard({ stats, templates = [], providers = {}, scheduled = [], deliveryLogs = [], supportedVariables = [] }) {
    const [tab, setTab] = useState('overview');

    const broadcastForm = useForm({
        title: '',
        message: '',
        category: 'announcements',
        priority: 'normal',
        target_audience: 'all',
        scheduled_for: '',
    });

    const tplForm = useForm({
        name: '',
        code: '',
        channel: 'in_app',
        recipient_type: 'all',
        subject: '',
        body: '',
        is_active: true,
    });

    const [activeProvider, setActiveProvider] = useState('email');
    const prov = providers[activeProvider] || {};
    const provForm = useForm({
        provider_name: prov.provider_name || 'smtp',
        is_enabled: Boolean(prov.is_enabled),
        from_address: prov.from_address || '',
        sender_id: prov.sender_id || '',
        dlt_entity_id: prov.dlt_entity_id || '',
        phone_number_id: prov.phone_number_id || '',
        business_account_id: prov.business_account_id || '',
        secret: '',
    });

    const switchProviderTab = (ch) => {
        setActiveProvider(ch);
        const p = providers[ch] || {};
        provForm.setData({
            provider_name: p.provider_name || (ch === 'email' ? 'smtp' : 'unconfigured'),
            is_enabled: Boolean(p.is_enabled),
            from_address: p.from_address || '',
            sender_id: p.sender_id || '',
            dlt_entity_id: p.dlt_entity_id || '',
            phone_number_id: p.phone_number_id || '',
            business_account_id: p.business_account_id || '',
            secret: '',
        });
    };

    const kpis = [
        { label: 'Total Notifications', value: stats.totalNotifications, sub: `${stats.unreadNotifications} unread · ${stats.readNotifications} read` },
        { label: 'Sent / Delivered', value: stats.sentNotifications, sub: `${stats.pendingNotifications} queued/processing` },
        { label: 'Failed Deliveries', value: stats.failedNotifications, sub: `${stats.scheduledNotifications} scheduled` },
        { label: 'Channel Breakdown', value: stats.inAppCount + stats.emailCount + stats.smsCount + stats.whatsappCount, sub: `In-App ${stats.inAppCount} · Email ${stats.emailCount} · SMS ${stats.smsCount} · WA ${stats.whatsappCount}` },
    ];

    const tabs = [
        { key: 'overview', label: 'Overview & Broadcast' },
        { key: 'templates', label: 'Templates' },
        { key: 'providers', label: 'Email / SMS / WhatsApp Settings' },
        { key: 'scheduled', label: 'Scheduled' },
        { key: 'logs', label: 'Delivery Logs' },
    ];

    return (
        <AdminLayout title="Advanced Notification Center" subtitle="Multi-channel notifications, templates, scheduler, provider settings, and delivery logs">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {kpis.map((k) => (
                    <Card key={k.label} padding="p-5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{k.label}</p>
                        <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">{k.value}</p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{k.sub}</p>
                    </Card>
                ))}
            </div>

            <div className="flex flex-wrap gap-2">
                {tabs.map((t) => (
                    <button
                        key={t.key}
                        type="button"
                        onClick={() => setTab(t.key)}
                        className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                            tab === t.key
                                ? 'bg-blue-600 text-white shadow-sm'
                                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {tab === 'overview' && (
                <div className="grid lg:grid-cols-12 gap-6">
                    <Card className="lg:col-span-6" padding="p-6">
                        <CardHeader icon={Send} title="Send / Schedule Broadcast" subtitle="Dispatch to roles now or schedule for later" />
                        <form onSubmit={(e) => { e.preventDefault(); broadcastForm.post('/admin/notification-center/broadcast', { onSuccess: () => broadcastForm.reset('title', 'message', 'scheduled_for') }); }} className="mt-4 space-y-4">
                            <FormField label="Title" required error={broadcastForm.errors.title}>
                                <input type="text" value={broadcastForm.data.title} onChange={(e) => broadcastForm.setData('title', e.target.value)} className="erp-input" />
                            </FormField>
                            <div className="grid grid-cols-3 gap-3">
                                <FormField label="Audience">
                                    <select value={broadcastForm.data.target_audience} onChange={(e) => broadcastForm.setData('target_audience', e.target.value)} className="erp-input">
                                        <option value="all">All Users</option>
                                        <option value="admins">Admins</option>
                                        <option value="teachers">Teachers</option>
                                        <option value="students">Students</option>
                                        <option value="parents">Parents</option>
                                        <option value="accountants">Accountants</option>
                                    </select>
                                </FormField>
                                <FormField label="Category">
                                    <select value={broadcastForm.data.category} onChange={(e) => broadcastForm.setData('category', e.target.value)} className="erp-input">
                                        <option value="announcements">Announcements</option>
                                        <option value="fees">Fees</option>
                                        <option value="exams">Exams</option>
                                        <option value="attendance">Attendance</option>
                                        <option value="general">General</option>
                                    </select>
                                </FormField>
                                <FormField label="Priority">
                                    <select value={broadcastForm.data.priority} onChange={(e) => broadcastForm.setData('priority', e.target.value)} className="erp-input">
                                        <option value="low">Low</option>
                                        <option value="normal">Normal</option>
                                        <option value="high">High</option>
                                        <option value="critical">Critical</option>
                                    </select>
                                </FormField>
                            </div>
                            <FormField label="Message" required error={broadcastForm.errors.message}>
                                <textarea rows={3} value={broadcastForm.data.message} onChange={(e) => broadcastForm.setData('message', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="Schedule For (optional)">
                                <input type="datetime-local" value={broadcastForm.data.scheduled_for} onChange={(e) => broadcastForm.setData('scheduled_for', e.target.value)} className="erp-input" />
                            </FormField>
                            <Button type="submit" icon={Send} loading={broadcastForm.processing}>
                                {broadcastForm.data.scheduled_for ? 'Schedule Notification' : 'Send Now'}
                            </Button>
                        </form>
                    </Card>

                    <Card className="lg:col-span-6" padding="p-6">
                        <CardHeader icon={Bell} title="Channel Distribution" subtitle="Actual delivery log counts by channel" />
                        <div className="mt-5">
                            <MiniBarChart
                                items={[
                                    { label: 'In-App', value: stats.inAppCount, color: 'bg-blue-600' },
                                    { label: 'Email', value: stats.emailCount, color: 'bg-indigo-600' },
                                    { label: 'SMS', value: stats.smsCount, color: 'bg-teal-600' },
                                    { label: 'WhatsApp', value: stats.whatsappCount, color: 'bg-emerald-600' },
                                ]}
                                valueFormatter={(v) => `${v} logs`}
                                emptyLabel="No delivery logs yet."
                            />
                        </div>
                    </Card>
                </div>
            )}

            {tab === 'templates' && (
                <div className="grid lg:grid-cols-12 gap-6">
                    <Card className="lg:col-span-5" padding="p-6">
                        <CardHeader title="Create Template" subtitle={`Variables: ${supportedVariables.map((v) => `{{${v}}}`).join(', ')}`} />
                        <form onSubmit={(e) => { e.preventDefault(); tplForm.post('/admin/notification-center/templates', { onSuccess: () => tplForm.reset() }); }} className="mt-4 space-y-3">
                            <FormField label="Name" required><input type="text" value={tplForm.data.name} onChange={(e) => tplForm.setData('name', e.target.value)} className="erp-input" /></FormField>
                            <FormField label="Code" required error={tplForm.errors.code}><input type="text" value={tplForm.data.code} onChange={(e) => tplForm.setData('code', e.target.value)} className="erp-input" /></FormField>
                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Channel">
                                    <select value={tplForm.data.channel} onChange={(e) => tplForm.setData('channel', e.target.value)} className="erp-input">
                                        <option value="in_app">In-App</option>
                                        <option value="email">Email</option>
                                        <option value="sms">SMS</option>
                                        <option value="whatsapp">WhatsApp</option>
                                    </select>
                                </FormField>
                                <FormField label="Recipient">
                                    <select value={tplForm.data.recipient_type} onChange={(e) => tplForm.setData('recipient_type', e.target.value)} className="erp-input">
                                        <option value="all">All</option>
                                        <option value="student">Student</option>
                                        <option value="parent">Parent</option>
                                        <option value="teacher">Teacher</option>
                                    </select>
                                </FormField>
                            </div>
                            <FormField label="Body" required error={tplForm.errors.body}>
                                <textarea rows={3} value={tplForm.data.body} onChange={(e) => tplForm.setData('body', e.target.value)} placeholder="Hello {{parent_name}}, fee {{fee_amount}} due {{due_date}}." className="erp-input" />
                            </FormField>
                            <Button type="submit" loading={tplForm.processing}>Save Template</Button>
                        </form>
                    </Card>

                    <Card className="lg:col-span-7">
                        <CardHeader title="Configured Templates" />
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {templates.map((t) => (
                                <div key={t.id} className="px-5 py-3.5 flex items-center justify-between text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">{t.name} <span className="font-mono text-xs text-slate-400">({t.code})</span></p>
                                        <p className="text-xs text-slate-500">{t.channel} · {t.body}</p>
                                    </div>
                                    <Button size="sm" variant="secondary" onClick={() => router.post(`/admin/notification-center/templates/${t.id}/toggle`)}>
                                        {t.is_active ? 'Disable' : 'Enable'}
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            )}

            {tab === 'providers' && (
                <Card padding="p-6">
                    <CardHeader icon={Settings} title="Provider Settings (Encrypted & Masked)" subtitle="Secrets are encrypted at rest and never returned in plain text" />
                    <div className="mt-4 flex gap-2">
                        {['email', 'sms', 'whatsapp'].map((ch) => (
                            <Button key={ch} size="sm" variant={activeProvider === ch ? 'primary' : 'secondary'} onClick={() => switchProviderTab(ch)}>
                                {ch.toUpperCase()}
                            </Button>
                        ))}
                    </div>
                    <form onSubmit={(e) => { e.preventDefault(); provForm.post(`/admin/notification-center/providers/${activeProvider}`, { onSuccess: () => provForm.setData('secret', '') }); }} className="mt-5 space-y-4 max-w-xl">
                        <FormField label="Provider Name">
                            <input type="text" value={provForm.data.provider_name} onChange={(e) => provForm.setData('provider_name', e.target.value)} className="erp-input" />
                        </FormField>
                        {activeProvider === 'email' && (
                            <FormField label="From Address"><input type="email" value={provForm.data.from_address} onChange={(e) => provForm.setData('from_address', e.target.value)} className="erp-input" /></FormField>
                        )}
                        {activeProvider === 'sms' && (
                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Sender ID"><input type="text" value={provForm.data.sender_id} onChange={(e) => provForm.setData('sender_id', e.target.value)} className="erp-input" /></FormField>
                                <FormField label="DLT Entity ID (India)"><input type="text" value={provForm.data.dlt_entity_id} onChange={(e) => provForm.setData('dlt_entity_id', e.target.value)} className="erp-input" /></FormField>
                            </div>
                        )}
                        {activeProvider === 'whatsapp' && (
                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Phone Number ID"><input type="text" value={provForm.data.phone_number_id} onChange={(e) => provForm.setData('phone_number_id', e.target.value)} className="erp-input" /></FormField>
                                <FormField label="Business Account ID"><input type="text" value={provForm.data.business_account_id} onChange={(e) => provForm.setData('business_account_id', e.target.value)} className="erp-input" /></FormField>
                            </div>
                        )}
                        <FormField label={prov.has_secret ? 'Update Secret / API Key / Token (Currently Configured)' : 'API Key / Access Token / Password'}>
                            <input type="password" value={provForm.data.secret} onChange={(e) => provForm.setData('secret', e.target.value)} placeholder="Leave blank to keep existing" className="erp-input" />
                        </FormField>
                        <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" checked={provForm.data.is_enabled} onChange={(e) => provForm.setData('is_enabled', e.target.checked)} />
                            <span>Enable {activeProvider.toUpperCase()} channel</span>
                        </label>
                        <Button type="submit" loading={provForm.processing}>Save {activeProvider.toUpperCase()} Settings</Button>
                    </form>
                </Card>
            )}

            {tab === 'scheduled' && (
                <Card>
                    <CardHeader icon={Clock} title="Scheduled Notifications" />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {scheduled.map((s) => (
                            <div key={s.id} className="px-5 py-3.5 flex items-center justify-between text-sm">
                                <div>
                                    <p className="font-semibold text-slate-900 dark:text-white">{s.title}</p>
                                    <p className="text-xs text-slate-500">{s.target_audience} · {s.scheduled_for}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <StatusBadge status={s.status} />
                                    {s.status === 'scheduled' && (
                                        <Button size="sm" variant="secondary" onClick={() => router.post(`/admin/notification-center/scheduled/${s.id}/status`, { status: 'paused' })}>Pause</Button>
                                    )}
                                    {s.status === 'paused' && (
                                        <Button size="sm" onClick={() => router.post(`/admin/notification-center/scheduled/${s.id}/status`, { status: 'scheduled' })}>Resume</Button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            )}

            {tab === 'logs' && (
                <Card>
                    <CardHeader title="Delivery Logs" subtitle="Queued, Sent, Delivered, and Failed channel attempts" />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {deliveryLogs.map((l) => (
                            <div key={l.id} className="px-5 py-3 flex items-center justify-between text-xs sm:text-sm">
                                <div>
                                    <p className="font-semibold text-slate-900 dark:text-white">{l.subject || l.channel} ({l.channel})</p>
                                    <p className="text-xs text-slate-500">{l.recipient_type} #{l.recipient_id} {l.failure_reason ? `· Error: ${l.failure_reason}` : ''}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <StatusBadge status={l.status} />
                                    {l.status === 'failed' && (
                                        <Button size="sm" variant="secondary" icon={RefreshCw} onClick={() => router.post(`/admin/notification-center/logs/${l.id}/retry`)}>Retry</Button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            )}
        </AdminLayout>
    );
}
