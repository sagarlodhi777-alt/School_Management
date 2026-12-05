import React from 'react';
import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Card from '@/Components/UI/Card';
import DataTable from '@/Components/UI/DataTable';
import { Activity, Database, HardDrive, ShieldAlert, CheckCircle2, Download, RefreshCw } from 'lucide-react';

export default function SystemHealth({ metrics = {} }) {
    return (
        <AdminLayout title="System Health & Backups">
            <Head title="System Health & Backups" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                            System Health, Security &amp; Backups
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Live infrastructure telemetry, authentication audit trail, and SHA-256 verified backups.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => router.post('/admin/system-health/backup')}
                        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                        <Database className="h-4 w-4" /> Create Verified Backup
                    </button>
                </div>

                {/* Live Health Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-xs text-slate-500">Database Connectivity</div>
                                <div className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                                    {metrics.db_connected ? 'Connected' : 'Disconnected'}
                                </div>
                                <div className="text-xs text-slate-400">
                                    {metrics.db_driver} {metrics.db_size_mb ? `(${metrics.db_size_mb} MB)` : ''}
                                </div>
                            </div>
                            <CheckCircle2 className={`h-6 w-6 ${metrics.db_connected ? 'text-emerald-500' : 'text-rose-500'}`} />
                        </div>
                    </Card>

                    <Card className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-xs text-slate-500">Queue &amp; Failed Jobs</div>
                                <div className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                                    {metrics.pending_jobs ?? 0} pending / {metrics.failed_jobs ?? 0} failed
                                </div>
                                <div className="text-xs text-slate-400">Driver: {metrics.queue_driver}</div>
                            </div>
                            <Activity className="h-6 w-6 text-indigo-500" />
                        </div>
                    </Card>

                    <Card className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-xs text-slate-500">Cache &amp; Environment</div>
                                <div className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                                    {metrics.cache_working ? 'Cache OK' : 'Cache Error'}
                                </div>
                                <div className="text-xs text-slate-400">
                                    ENV: {metrics.app_env} • Debug: {metrics.app_debug ? 'ON' : 'OFF'}
                                </div>
                            </div>
                            <RefreshCw className="h-6 w-6 text-emerald-500" />
                        </div>
                    </Card>

                    <Card className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-xs text-slate-500">Storage Availability</div>
                                <div className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                                    {metrics.storage_free_gb ?? '-'} GB free
                                </div>
                                <div className="text-xs text-slate-400">Total: {metrics.storage_total_gb ?? '-'} GB</div>
                            </div>
                            <HardDrive className="h-6 w-6 text-slate-500" />
                        </div>
                    </Card>
                </div>

                {/* Backups Table */}
                <Card className="p-5">
                    <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
                        Verified Database Backups
                    </h2>
                    <DataTable
                        columns={[
                            { key: 'backup_name', label: 'Backup Name' },
                            { key: 'type', label: 'Type' },
                            { key: 'size', label: 'Size' },
                            { key: 'checksum', label: 'SHA-256 Checksum' },
                            { key: 'created', label: 'Created' },
                            { key: 'download', label: 'Download', className: 'text-right' },
                        ]}
                        isEmpty={(metrics.backups || []).length === 0}
                        emptyState={<p className="text-center text-slate-400">No backups created yet.</p>}
                        className="rounded-none border-0 shadow-none"
                    >
                        {(metrics.backups || []).map((b) => (
                            <tr key={b.id} data-date={b.created_at ? String(b.created_at).slice(0, 10) : ''}>
                                <td className="px-5 py-3 font-medium text-slate-800 dark:text-slate-200">{b.backup_name}</td>
                                <td className="px-5 py-3">{b.backup_type}</td>
                                <td className="px-5 py-3">{(b.file_size / 1024).toFixed(1)} KB</td>
                                <td className="px-5 py-3 font-mono text-xs text-slate-500">{b.checksum_sha256?.slice(0, 16)}…</td>
                                <td className="px-5 py-3 text-xs text-slate-500">{new Date(b.created_at).toLocaleString()}</td>
                                <td className="px-5 py-3 text-right">
                                    <a
                                        href={`/admin/system-health/backups/${b.id}/download`}
                                        className="inline-flex items-center gap-1 rounded bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700"
                                    >
                                        <Download className="h-3 w-3" /> Download
                                    </a>
                                </td>
                            </tr>
                        ))}
                    </DataTable>
                </Card>

                {/* Recent Login Activity */}
                <Card className="p-5">
                    <div className="mb-3 flex items-center gap-2">
                        <ShieldAlert className="h-4 w-4 text-indigo-500" />
                        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                            Recent Login Activity Audit
                        </h2>
                    </div>
                    <DataTable
                        columns={[
                            { key: 'guard', label: 'Guard', filterable: true },
                            { key: 'email', label: 'Email' },
                            { key: 'status', label: 'Status' },
                            { key: 'ip_address', label: 'IP Address' },
                            { key: 'timestamp', label: 'Timestamp' },
                        ]}
                        isEmpty={(metrics.recent_logins || []).length === 0}
                        emptyState={<p className="text-center text-slate-400">No login activity recorded.</p>}
                        className="rounded-none border-0 shadow-none"
                    >
                        {(metrics.recent_logins || []).map((l) => (
                            <tr key={l.id} data-date={l.created_at ? String(l.created_at).slice(0, 10) : ''}>
                                <td className="px-5 py-3 uppercase text-xs font-semibold">{l.guard}</td>
                                <td className="px-5 py-3">{l.email}</td>
                                <td className="px-5 py-3">
                                    <span
                                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                                            l.status === 'success'
                                                ? 'bg-emerald-100 text-emerald-700'
                                                : 'bg-rose-100 text-rose-700'
                                        }`}
                                    >
                                        {l.status}
                                    </span>
                                </td>
                                <td className="px-5 py-3 font-mono text-xs">{l.ip_address}</td>
                                <td className="px-5 py-3 text-xs text-slate-500">{new Date(l.created_at).toLocaleString()}</td>
                            </tr>
                        ))}
                    </DataTable>
                </Card>
            </div>
        </AdminLayout>
    );
}
