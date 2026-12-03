import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { Bus, CreditCard, Search, X } from 'lucide-react';
import AccountantLayout from '../../Layouts/AccountantLayout';
import Button from '../../Components/UI/Button';
import Card, { CardHeader } from '../../Components/UI/Card';
import DataTable from '../../Components/UI/DataTable';
import EmptyState from '../../Components/UI/EmptyState';
import FormField from '../../Components/UI/FormField';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function AccountantTransportFees({ allocations = [], transportFees, stats, filters }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [billTarget, setBillTarget] = useState(null);

    const billForm = useForm({
        billing_period: new Date().toISOString().slice(0, 7),
        due_date: new Date(Date.now() + 86400000 * 10).toISOString().slice(0, 10),
    });

    return (
        <AccountantLayout
            title="Transport Fees"
            subtitle="Bill monthly/term transport charges and track collections via the unified fee ledger"
            actions={
                <Link
                    href="/accountant/student-fees"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                    <CreditCard className="h-3.5 w-3.5" />
                    <span>Collect Payments</span>
                </Link>
            }
        >
            <div className="grid sm:grid-cols-3 gap-4">
                <Card padding="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Active Transport Students</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">{stats?.totalTransportStudents ?? 0}</p>
                </Card>
                <Card padding="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Monthly Transport Collection</p>
                    <p className="mt-2 text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">${Number(stats?.monthlyTransportCollection || 0).toFixed(2)}</p>
                </Card>
                <Card padding="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Pending Transport Fees</p>
                    <p className="mt-2 text-2xl font-bold text-rose-700 dark:text-rose-400 tabular-nums">${Number(stats?.pendingTransportFees || 0).toFixed(2)}</p>
                </Card>
            </div>

            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs">
                <div className="relative max-w-sm">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            router.get('/accountant/transport-fees', { search: e.target.value || undefined }, { preserveState: true, replace: true });
                        }}
                        placeholder="Search student or admission no..."
                        className="erp-input pl-10"
                    />
                </div>
            </div>

            <Card>
                <CardHeader icon={Bus} title="Active Transport Allocations" subtitle="Generate transport fee invoices for billing periods" />
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {allocations.length === 0 ? (
                        <p className="p-6 text-sm text-slate-500 dark:text-slate-400 text-center">No active transport allocations found.</p>
                    ) : (
                        allocations.map((a) => (
                            <div key={a.id} className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm">
                                <div>
                                    <p className="font-semibold text-slate-900 dark:text-white">{a.student?.name} ({a.student?.admission_no})</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {a.route?.name} · {a.vehicle?.registration_number} · ${Number(a.transport_fee_amount).toFixed(2)} ({a.billing_frequency})
                                    </p>
                                </div>
                                <Button variant="emerald" size="sm" onClick={() => setBillTarget(a)}>
                                    Generate Bill
                                </Button>
                            </div>
                        ))
                    )}
                </div>
            </Card>

            <DataTable
                columns={[
                    { key: 'student', label: 'Student' },
                    { key: 'title', label: 'Fee Title' },
                    { key: 'period', label: 'Period' },
                    { key: 'net', label: 'Amount' },
                    { key: 'balance', label: 'Balance' },
                    { key: 'status', label: 'Status' },
                ]}
                isEmpty={transportFees.data.length === 0}
                emptyState={<EmptyState icon={Bus} accent="emerald" title="No transport fees billed" description="Generate transport bills from active allocations above." />}
                paginationLinks={transportFees.links}
                paginationMeta={{ from: transportFees.from, to: transportFees.to, total: transportFees.total }}
            >
                {transportFees.data.map((fee) => (
                    <tr key={fee.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">{fee.student?.name}</td>
                        <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">{fee.title}</td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">{fee.billing_period || '—'}</td>
                        <td className="px-4 py-3.5 font-semibold tabular-nums text-slate-900 dark:text-white">${Number(fee.net_amount).toFixed(2)}</td>
                        <td className="px-4 py-3.5 font-bold tabular-nums text-rose-600 dark:text-rose-400">${Number(fee.balance_amount).toFixed(2)}</td>
                        <td className="px-4 py-3.5"><StatusBadge status={fee.status} /></td>
                    </tr>
                ))}
            </DataTable>

            {billTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-md rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Bill Transport Fee — {billTarget.student?.name}</h3>
                            <button type="button" onClick={() => setBillTarget(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-4 w-4" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); billForm.post(`/accountant/transport-fees/${billTarget.id}/generate`, { onSuccess: () => setBillTarget(null) }); }} className="mt-4 space-y-4">
                            <FormField label="Billing Period (e.g. 2026-12)" required error={billForm.errors.billing_period}>
                                <input type="text" value={billForm.data.billing_period} onChange={(e) => billForm.setData('billing_period', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="Due Date">
                                <input type="date" value={billForm.data.due_date} onChange={(e) => billForm.setData('due_date', e.target.value)} className="erp-input" />
                            </FormField>
                            <div className="flex justify-end gap-2 pt-2">
                                <Button variant="secondary" onClick={() => setBillTarget(null)}>Cancel</Button>
                                <Button type="submit" variant="emerald" loading={billForm.processing}>Generate Bill</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AccountantLayout>
    );
}
