import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { CreditCard, Plus, Search, Users, X, XCircle } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function TransportAllocations({ allocations, students = [], academicYears = [], routes = [], vehicles = [], filters }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [routeFilter, setRouteFilter] = useState(filters?.route_id || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [feeTarget, setFeeTarget] = useState(null);

    const defaultYearId = academicYears.find((y) => y.is_current)?.id || academicYears[0]?.id || '';
    const firstRoute = routes[0];

    const { data, setData, post, processing, errors, reset } = useForm({
        student_id: students[0]?.id || '',
        academic_year_id: defaultYearId,
        route_id: firstRoute?.id || '',
        vehicle_id: firstRoute?.vehicle_id || vehicles[0]?.id || '',
        pickup_stop_id: firstRoute?.stops?.[0]?.id || '',
        drop_stop_id: firstRoute?.stops?.[0]?.id || '',
        transport_fee_amount: 150,
        billing_frequency: 'monthly',
        start_date: new Date().toISOString().slice(0, 10),
        end_date: '',
        remarks: '',
    });

    const feeForm = useForm({
        billing_period: new Date().toISOString().slice(0, 7),
        due_date: new Date(Date.now() + 86400000 * 10).toISOString().slice(0, 10),
    });

    const selectedRoute = routes.find((r) => String(r.id) === String(data.route_id));
    const routeStops = selectedRoute?.stops || [];

    const handleRouteChange = (nextRouteId) => {
        const nextRoute = routes.find((r) => String(r.id) === String(nextRouteId));
        setData({
            ...data,
            route_id: nextRouteId,
            vehicle_id: nextRoute?.vehicle_id || data.vehicle_id,
            pickup_stop_id: nextRoute?.stops?.[0]?.id || '',
            drop_stop_id: nextRoute?.stops?.[0]?.id || '',
        });
    };

    const applyFilters = (nextSearch = search, nextRoute = routeFilter) => {
        router.get('/admin/transport/allocations', {
            search: nextSearch || undefined,
            route_id: nextRoute || undefined,
        }, { preserveState: true, replace: true });
    };

    return (
        <AdminLayout
            title="Student Transport Allocations"
            subtitle="Assign students to routes, vehicles, and stops with capacity & fee enforcement"
            actions={<Button icon={Plus} onClick={() => setModalOpen(true)}>Allocate Student</Button>}
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); applyFilters(e.target.value, routeFilter); }}
                        placeholder="Search by student name or admission no..."
                        className="erp-input pl-10"
                    />
                </div>
                <select value={routeFilter} onChange={(e) => { setRouteFilter(e.target.value); applyFilters(search, e.target.value); }} className="erp-input w-full sm:w-52">
                    <option value="">All Routes</option>
                    {routes.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.code})</option>)}
                </select>
            </div>

            <DataTable
                columns={[
                    { key: 'student', label: 'Student' },
                    { key: 'route', label: 'Route & Vehicle' },
                    { key: 'stops', label: 'Pickup / Drop' },
                    { key: 'fee', label: 'Transport Fee' },
                    { key: 'status', label: 'Status' },
                    { key: 'actions', label: 'Actions', className: 'text-right' },
                ]}
                isEmpty={allocations.data.length === 0}
                emptyState={
                    <EmptyState
                        icon={Users}
                        title="No student allocations yet"
                        description="Allocate students to active transport routes and stops."
                        action={<Button icon={Plus} onClick={() => setModalOpen(true)}>Allocate Student</Button>}
                    />
                }
                paginationLinks={allocations.links}
                paginationMeta={{ from: allocations.from, to: allocations.to, total: allocations.total }}
            >
                {allocations.data.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                        <td className="px-4 py-3.5">
                            <p className="font-semibold text-slate-900 dark:text-white">{a.student?.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{a.student?.admission_no}</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                            <div className="font-semibold text-slate-800 dark:text-slate-200">{a.route?.name}</div>
                            <div className="text-slate-500 dark:text-slate-400">{a.vehicle?.registration_number}</div>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                            <div>P: {a.pickup_stop?.stop_name} ({a.pickup_stop?.pickup_time})</div>
                            <div>D: {a.drop_stop?.stop_name} ({a.drop_stop?.drop_time})</div>
                        </td>
                        <td className="px-4 py-3.5 text-xs tabular-nums">
                            <div className="font-bold text-slate-900 dark:text-white">${Number(a.transport_fee_amount).toFixed(2)}</div>
                            <div className="capitalize text-slate-500 dark:text-slate-400">{a.billing_frequency}</div>
                        </td>
                        <td className="px-4 py-3.5"><StatusBadge status={a.status} /></td>
                        <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                                {a.status === 'active' && (
                                    <>
                                        <Button size="sm" variant="emerald" icon={CreditCard} onClick={() => setFeeTarget(a)}>
                                            Bill Fee
                                        </Button>
                                        <button
                                            type="button"
                                            onClick={() => router.post(`/admin/transport/allocations/${a.id}/deactivate`)}
                                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                                            title="Deactivate allocation"
                                        >
                                            <XCircle className="h-4 w-4" />
                                        </button>
                                    </>
                                )}
                            </div>
                        </td>
                    </tr>
                ))}
            </DataTable>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-xl rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Allocate Student to Transport</h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-4 w-4" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); post('/admin/transport/allocations', { onSuccess: () => { reset(); setModalOpen(false); } }); }} className="mt-5 space-y-4">
                            <FormField label="Student" required error={errors.student_id}>
                                <select value={data.student_id} onChange={(e) => setData('student_id', e.target.value)} className="erp-input">
                                    {students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.admission_no})</option>)}
                                </select>
                            </FormField>
                            <div className="grid sm:grid-cols-2 gap-4">
                                <FormField label="Route" required error={errors.route_id}>
                                    <select value={data.route_id} onChange={(e) => handleRouteChange(e.target.value)} className="erp-input">
                                        <option value="">Select route</option>
                                        {routes.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.code})</option>)}
                                    </select>
                                </FormField>
                                <FormField label="Vehicle" required error={errors.vehicle_id}>
                                    <select value={data.vehicle_id} onChange={(e) => setData('vehicle_id', e.target.value)} className="erp-input">
                                        <option value="">Select vehicle</option>
                                        {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration_number} ({v.active_allocations_count}/{v.seating_capacity})</option>)}
                                    </select>
                                </FormField>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-4">
                                <FormField label="Pickup Stop" required error={errors.pickup_stop_id}>
                                    <select value={data.pickup_stop_id} onChange={(e) => setData('pickup_stop_id', e.target.value)} className="erp-input">
                                        <option value="">Select pickup stop</option>
                                        {routeStops.map((s) => <option key={s.id} value={s.id}>{s.stop_name} ({s.pickup_time})</option>)}
                                    </select>
                                </FormField>
                                <FormField label="Drop Stop" required error={errors.drop_stop_id}>
                                    <select value={data.drop_stop_id} onChange={(e) => setData('drop_stop_id', e.target.value)} className="erp-input">
                                        <option value="">Select drop stop</option>
                                        {routeStops.map((s) => <option key={s.id} value={s.id}>{s.stop_name} ({s.drop_time})</option>)}
                                    </select>
                                </FormField>
                            </div>
                            <div className="grid sm:grid-cols-3 gap-4">
                                <FormField label="Fee Amount" required error={errors.transport_fee_amount}>
                                    <input type="number" step="0.01" value={data.transport_fee_amount} onChange={(e) => setData('transport_fee_amount', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Frequency" required>
                                    <select value={data.billing_frequency} onChange={(e) => setData('billing_frequency', e.target.value)} className="erp-input">
                                        <option value="monthly">Monthly</option>
                                        <option value="term">Term</option>
                                        <option value="annual">Annual</option>
                                        <option value="one_time">One Time</option>
                                    </select>
                                </FormField>
                                <FormField label="Start Date" required error={errors.start_date}>
                                    <input type="date" value={data.start_date} onChange={(e) => setData('start_date', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>
                            <div className="flex justify-end gap-2.5 pt-2">
                                <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={processing}>Allocate Student</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {feeTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-md rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Generate Transport Fee — {feeTarget.student?.name}</h3>
                            <button type="button" onClick={() => setFeeTarget(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-4 w-4" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); feeForm.post(`/admin/transport/allocations/${feeTarget.id}/generate-fee`, { onSuccess: () => setFeeTarget(null) }); }} className="mt-4 space-y-4">
                            <FormField label="Billing Period (e.g. 2026-12)" required error={feeForm.errors.billing_period}>
                                <input type="text" value={feeForm.data.billing_period} onChange={(e) => feeForm.setData('billing_period', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="Due Date">
                                <input type="date" value={feeForm.data.due_date} onChange={(e) => feeForm.setData('due_date', e.target.value)} className="erp-input" />
                            </FormField>
                            <div className="flex justify-end gap-2 pt-2">
                                <Button variant="secondary" onClick={() => setFeeTarget(null)}>Cancel</Button>
                                <Button type="submit" variant="emerald" loading={feeForm.processing}>Generate Fee</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
