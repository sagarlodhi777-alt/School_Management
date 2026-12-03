import { useState } from 'react';
import { router } from '@inertiajs/react';
import { AlertTriangle, BarChart3, Download, Printer } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import Card, { CardHeader } from '../../../Components/UI/Card';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function TransportReports({ allocations = [], transportFees = [], expiringVehicles = [], routes = [], vehicles = [], filters }) {
    const [routeId, setRouteId] = useState(filters?.route_id || '');
    const [vehicleId, setVehicleId] = useState(filters?.vehicle_id || '');

    const applyFilters = (nextRoute = routeId, nextVehicle = vehicleId) => {
        router.get('/admin/transport/reports', {
            route_id: nextRoute || undefined,
            vehicle_id: nextVehicle || undefined,
        }, { preserveState: true, replace: true });
    };

    return (
        <AdminLayout
            title="Transport Reports"
            subtitle="Route-wise allocations, transport fee ledger, and vehicle document expiry reports"
            actions={
                <div className="flex items-center gap-2 print:hidden">
                    <a
                        href="/admin/transport/reports/export-csv"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                        <Download className="h-3.5 w-3.5" />
                        <span>Export CSV</span>
                    </a>
                    <Button size="sm" icon={Printer} onClick={() => window.print()}>
                        Print / PDF
                    </Button>
                </div>
            }
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-3 print:hidden">
                <select value={routeId} onChange={(e) => { setRouteId(e.target.value); applyFilters(e.target.value, vehicleId); }} className="erp-input w-full sm:w-52">
                    <option value="">All Routes</option>
                    {routes.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.code})</option>)}
                </select>
                <select value={vehicleId} onChange={(e) => { setVehicleId(e.target.value); applyFilters(routeId, e.target.value); }} className="erp-input w-full sm:w-52">
                    <option value="">All Vehicles</option>
                    {vehicles.map((v) => <option key={v.id} value={v.id}>{v.name} ({v.registration_number})</option>)}
                </select>
            </div>

            <DataTable
                columns={[
                    { key: 'student', label: 'Student' },
                    { key: 'route', label: 'Route' },
                    { key: 'vehicle', label: 'Vehicle' },
                    { key: 'stops', label: 'Pickup / Drop' },
                    { key: 'fee', label: 'Fee' },
                    { key: 'status', label: 'Status' },
                ]}
                isEmpty={allocations.length === 0}
                emptyState={<EmptyState icon={BarChart3} title="No allocations match filters" description="Adjust route or vehicle filters to inspect allocation reports." />}
            >
                {allocations.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{a.student?.name} ({a.student?.admission_no})</td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{a.route?.name}</td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">{a.vehicle?.registration_number}</td>
                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{a.pickup_stop?.stop_name} → {a.drop_stop?.stop_name}</td>
                        <td className="px-4 py-3 font-semibold tabular-nums text-slate-900 dark:text-white">${Number(a.transport_fee_amount).toFixed(2)}</td>
                        <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                    </tr>
                ))}
            </DataTable>

            <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader icon={BarChart3} title="Transport Fee Billing Summary" subtitle="Recent transport charges" />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {transportFees.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 dark:text-slate-400 text-center">No transport fees billed yet.</p>
                        ) : (
                            transportFees.slice(0, 10).map((f) => (
                                <div key={f.id} className="px-5 py-3 flex items-center justify-between text-xs sm:text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">{f.student?.name}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">{f.title}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-slate-900 dark:text-white tabular-nums">${Number(f.net_amount).toFixed(2)}</p>
                                        <StatusBadge status={f.status} />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </Card>

                <Card>
                    <CardHeader
                        icon={AlertTriangle}
                        iconClassName="bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900"
                        title="Vehicle Document Expiry (Next 30 Days)"
                        subtitle="Insurance, fitness, permit & pollution"
                    />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {expiringVehicles.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 dark:text-slate-400 text-center">All vehicle compliance documents are up to date.</p>
                        ) : (
                            expiringVehicles.map((v) => (
                                <div key={v.id} className="px-5 py-3 text-xs sm:text-sm">
                                    <p className="font-semibold text-slate-900 dark:text-white">{v.name} ({v.registration_number})</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Ins: {v.insurance_expiry_date || '—'} · Fit: {v.fitness_expiry_date || '—'} · Permit: {v.permit_expiry_date || '—'}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                </Card>
            </div>
        </AdminLayout>
    );
}
