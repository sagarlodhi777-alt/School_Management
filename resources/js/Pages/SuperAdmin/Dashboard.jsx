import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Building2, DollarSign, Users, ShieldCheck, LogOut, Ticket, Activity, Layers } from 'lucide-react';

export default function SuperAdminDashboard({
    stats = {},
    tenants = [],
    plans = [],
    invoices = [],
    tickets = [],
    activities = [],
}) {
    const [tab, setTab] = useState('tenants');

    const planForm = useForm({
        name: '',
        code: '',
        description: '',
        monthly_price: 2999,
        annual_price: 29990,
        trial_days: 14,
        student_limit: 500,
        staff_limit: 50,
        storage_limit_mb: 2048,
    });

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100">
            <Head title="Super Admin — SchoolOS SaaS" />

            {/* Top Bar */}
            <header className="border-b border-amber-500/20 bg-slate-900/90 px-6 py-4">
                <div className="mx-auto flex max-w-7xl items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
                            <ShieldCheck className="h-5 w-5" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-white">SchoolOS SaaS Platform</h1>
                            <p className="text-xs text-amber-400">Super Admin Control Center</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => router.post('/super-admin/logout')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
                    >
                        <LogOut className="h-3.5 w-3.5" /> Logout
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-7xl space-y-6 p-6">
                {/* KPI Grid */}
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
                    {[
                        { label: 'Total Schools', value: stats.total_schools ?? 0, icon: Building2 },
                        { label: 'Active / Trial', value: `${stats.active_schools ?? 0} / ${stats.trial_schools ?? 0}`, icon: ShieldCheck },
                        { label: 'Suspended / Expired', value: `${stats.suspended_schools ?? 0} / ${stats.expired_schools ?? 0}`, icon: Activity },
                        { label: 'MRR (Verified)', value: `₹${Number(stats.mrr ?? 0).toLocaleString()}`, icon: DollarSign },
                        { label: 'Total Students', value: stats.total_students ?? 0, icon: Users },
                    ].map((kpi) => (
                        <div key={kpi.label} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                            <div className="flex items-center justify-between text-xs text-slate-400">
                                <span>{kpi.label}</span>
                                <kpi.icon className="h-4 w-4 text-amber-400" />
                            </div>
                            <div className="mt-2 text-xl font-bold text-white">{kpi.value}</div>
                        </div>
                    ))}
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap gap-2">
                    {[
                        { id: 'tenants', label: `Schools (${tenants.length})`, icon: Building2 },
                        { id: 'plans', label: `Plans (${plans.length})`, icon: Layers },
                        { id: 'invoices', label: `Invoices (${invoices.length})`, icon: DollarSign },
                        { id: 'tickets', label: `Support (${tickets.length})`, icon: Ticket },
                        { id: 'activity', label: 'Platform Audit Log', icon: Activity },
                    ].map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => setTab(item.id)}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                                tab === item.id
                                    ? 'bg-amber-500 text-slate-950'
                                    : 'border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
                            }`}
                        >
                            <item.icon className="h-3.5 w-3.5" /> {item.label}
                        </button>
                    ))}
                </div>

                {/* Tenants Table */}
                {tab === 'tenants' && (
                    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 p-5">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                                    <th className="py-2 pr-3 w-14">S No.</th>
                                    <th className="py-2">School</th>
                                    <th className="py-2">Code</th>
                                    <th className="py-2">Plan</th>
                                    <th className="py-2">Status</th>
                                    <th className="py-2 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {tenants.map((t, idx) => (
                                    <tr key={t.id}>
                                        <td className="py-3 pr-3 text-xs font-semibold text-slate-400 tabular-nums">{idx + 1}</td>
                                        <td className="py-3 font-medium text-white">
                                            <div>{t.name}</div>
                                            <div className="text-xs text-slate-400">{t.email}</div>
                                        </td>
                                        <td className="py-3 font-mono text-xs text-amber-400">{t.code}</td>
                                        <td className="py-3 text-xs">{t.active_subscription?.plan?.name ?? 'None'}</td>
                                        <td className="py-3">
                                            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs uppercase text-amber-300">
                                                {t.status}
                                            </span>
                                        </td>
                                        <td className="py-3 text-right">
                                            <div className="inline-flex gap-2">
                                                {t.status !== 'active' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => router.post(`/super-admin/tenants/${t.id}/status`, { status: 'active' })}
                                                        className="rounded bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-500"
                                                    >
                                                        Activate
                                                    </button>
                                                )}
                                                {t.status !== 'suspended' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => router.post(`/super-admin/tenants/${t.id}/status`, { status: 'suspended' })}
                                                        className="rounded bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-500"
                                                    >
                                                        Suspend
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Plans Tab */}
                {tab === 'plans' && (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                planForm.post('/super-admin/plans', { onSuccess: () => planForm.reset() });
                            }}
                            className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-5 lg:col-span-4"
                        >
                            <h2 className="font-semibold text-white">Create Subscription Plan</h2>
                            <input
                                type="text"
                                placeholder="Plan Name"
                                value={planForm.data.name}
                                onChange={(e) => planForm.setData('name', e.target.value)}
                                className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                                required
                            />
                            <input
                                type="text"
                                placeholder="Code (e.g. GROWTH)"
                                value={planForm.data.code}
                                onChange={(e) => planForm.setData('code', e.target.value)}
                                className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                                required
                            />
                            <div className="grid grid-cols-2 gap-2">
                                <input
                                    type="number"
                                    placeholder="Monthly Price"
                                    value={planForm.data.monthly_price}
                                    onChange={(e) => planForm.setData('monthly_price', e.target.value)}
                                    className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                                />
                                <input
                                    type="number"
                                    placeholder="Student Limit"
                                    value={planForm.data.student_limit}
                                    onChange={(e) => planForm.setData('student_limit', e.target.value)}
                                    className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full rounded-lg bg-amber-500 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400"
                            >
                                Save Plan
                            </button>
                        </form>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:col-span-8">
                            {plans.map((p) => (
                                <div key={p.id} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                                    <div className="text-xs font-mono text-amber-400">{p.code}</div>
                                    <div className="mt-1 text-lg font-bold text-white">{p.name}</div>
                                    <div className="mt-2 text-sm text-slate-300">₹{p.monthly_price}/mo • ₹{p.annual_price}/yr</div>
                                    <div className="mt-2 text-xs text-slate-400">
                                        Max Students: {p.student_limit} • Staff: {p.staff_limit} • Storage: {p.storage_limit_mb} MB
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Invoices Tab */}
                {tab === 'invoices' && (
                    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 p-5">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                                    <th className="py-2 pr-3 w-14">S No.</th>
                                    <th className="py-2">Invoice #</th>
                                    <th className="py-2">School</th>
                                    <th className="py-2">Amount</th>
                                    <th className="py-2">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {invoices.map((inv, idx) => (
                                    <tr key={inv.id}>
                                        <td className="py-2 pr-3 text-xs font-semibold text-slate-400 tabular-nums">{idx + 1}</td>
                                        <td className="py-2 font-mono text-xs">{inv.invoice_number}</td>
                                        <td className="py-2">{inv.tenant?.name}</td>
                                        <td className="py-2">{inv.currency} {inv.amount}</td>
                                        <td className="py-2 uppercase text-xs text-amber-300">{inv.status}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Support Tickets Tab */}
                {tab === 'tickets' && (
                    <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-5">
                        {tickets.map((t) => (
                            <div key={t.id} className="flex items-center justify-between rounded-lg border border-slate-800 p-3">
                                <div>
                                    <div className="font-semibold text-white">
                                        [{t.ticket_number}] {t.subject}
                                    </div>
                                    <div className="text-xs text-slate-400">
                                        School: {t.tenant?.name} • Priority: {t.priority} • Status: {t.status}
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => router.post(`/super-admin/tickets/${t.id}/reply`, { message: 'Resolved by platform support.', status: 'resolved' })}
                                    className="rounded bg-amber-500 px-3 py-1 text-xs font-bold text-slate-950"
                                >
                                    Mark Resolved
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {/* Activity Log Tab */}
                {tab === 'activity' && (
                    <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900 p-5 text-xs">
                        {activities.map((a) => (
                            <div key={a.id} className="flex justify-between border-b border-slate-800 py-2">
                                <span className="text-slate-200">{a.description}</span>
                                <span className="text-slate-500">{new Date(a.created_at).toLocaleString()}</span>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
