import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Edit2, MapPin, Plus, Route, Search, Trash2, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import Card, { CardHeader } from '../../../Components/UI/Card';
import ConfirmModal from '../../../Components/UI/ConfirmModal';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import Pagination from '../../../Components/UI/Pagination';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function TransportRoutes({ routes, vehicles = [], drivers = [], filters }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [statusFilter, setStatusFilter] = useState(filters?.status || '');
    const [routeModalOpen, setRouteModalOpen] = useState(false);
    const [editingRoute, setEditingRoute] = useState(null);
    const [stopRoute, setStopRoute] = useState(null);
    const [deleteRoute, setDeleteRoute] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const routeForm = useForm({
        name: '',
        code: '',
        starting_location: '',
        destination: '',
        description: '',
        estimated_duration_minutes: 45,
        vehicle_id: '',
        driver_id: '',
        status: 'active',
    });

    const stopForm = useForm({
        stop_name: '',
        stop_code: '',
        location_description: '',
        pickup_time: '07:30',
        drop_time: '15:30',
        stop_order: 1,
        remarks: '',
    });

    const applyFilters = (nextSearch = search, nextStatus = statusFilter) => {
        router.get('/admin/transport/routes', {
            search: nextSearch || undefined,
            status: nextStatus || undefined,
        }, { preserveState: true, replace: true });
    };

    const openCreateRoute = () => {
        setEditingRoute(null);
        routeForm.reset();
        routeForm.clearErrors();
        setRouteModalOpen(true);
    };

    const openEditRoute = (r) => {
        setEditingRoute(r);
        routeForm.clearErrors();
        routeForm.setData({
            name: r.name,
            code: r.code,
            starting_location: r.starting_location,
            destination: r.destination,
            description: r.description || '',
            estimated_duration_minutes: r.estimated_duration_minutes || '',
            vehicle_id: r.vehicle_id || '',
            driver_id: r.driver_id || '',
            status: r.status,
        });
        setRouteModalOpen(true);
    };

    const submitRoute = (e) => {
        e.preventDefault();
        if (editingRoute) {
            routeForm.put(`/admin/transport/routes/${editingRoute.id}`, { onSuccess: () => setRouteModalOpen(false) });
        } else {
            routeForm.post('/admin/transport/routes', { onSuccess: () => { routeForm.reset(); setRouteModalOpen(false); } });
        }
    };

    const openAddStop = (r) => {
        setStopRoute(r);
        stopForm.reset();
        stopForm.setData('stop_order', (r.stops?.length || 0) + 1);
        stopForm.clearErrors();
    };

    const submitStop = (e) => {
        e.preventDefault();
        if (!stopRoute) return;
        stopForm.post(`/admin/transport/routes/${stopRoute.id}/stops`, {
            onSuccess: () => {
                stopForm.reset();
                setStopRoute(null);
            },
        });
    };

    return (
        <AdminLayout
            title="Routes & Stops"
            subtitle="Configure bus routes, assign vehicles & drivers, and manage ordered pickup/drop stops"
            actions={<Button icon={Plus} onClick={openCreateRoute}>Create Route</Button>}
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); applyFilters(e.target.value, statusFilter); }}
                        placeholder="Search routes by name, code, or location..."
                        className="erp-input pl-10"
                    />
                </div>
                <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); applyFilters(search, e.target.value); }} className="erp-input w-full sm:w-44">
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="suspended">Suspended</option>
                </select>
            </div>

            {routes.data.length === 0 ? (
                <Card>
                    <EmptyState
                        icon={Route}
                        title="No transport routes found"
                        description="Create routes and add ordered stops with pickup & drop timings."
                        action={<Button icon={Plus} onClick={openCreateRoute}>Create Route</Button>}
                    />
                </Card>
            ) : (
                <div className="space-y-5">
                    {routes.data.map((r) => (
                        <Card key={r.id}>
                            <CardHeader
                                icon={Route}
                                title={`${r.name} (${r.code})`}
                                subtitle={`${r.starting_location} → ${r.destination} · Vehicle: ${r.vehicle?.registration_number || 'Unassigned'} · Driver: ${r.driver?.full_name || 'Unassigned'}`}
                                action={
                                    <div className="flex items-center gap-2">
                                        <StatusBadge status={r.status} />
                                        <Button size="sm" variant="secondary" icon={MapPin} onClick={() => openAddStop(r)}>
                                            Add Stop
                                        </Button>
                                        <button type="button" onClick={() => openEditRoute(r)} className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-600">
                                            <Edit2 className="h-4 w-4" />
                                        </button>
                                        <button type="button" onClick={() => setDeleteRoute(r)} className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-600">
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                }
                            />
                            <div className="p-4 sm:p-5">
                                {r.stops?.length === 0 ? (
                                    <p className="text-xs text-slate-500 dark:text-slate-400">No stops added to this route yet.</p>
                                ) : (
                                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                        {r.stops.map((s) => (
                                            <div key={s.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3 flex items-start justify-between gap-2 text-xs">
                                                <div>
                                                    <p className="font-bold text-slate-900 dark:text-white">
                                                        #{s.stop_order} · {s.stop_name} <span className="font-mono text-slate-400">({s.stop_code})</span>
                                                    </p>
                                                    <p className="mt-1 text-slate-500 dark:text-slate-400">
                                                        Pickup: {s.pickup_time} · Drop: {s.drop_time}
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => router.delete(`/admin/transport/stops/${s.id}`)}
                                                    className="text-slate-400 hover:text-rose-600 p-1"
                                                    title="Remove stop"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </Card>
                    ))}
                    <Pagination links={routes.links} meta={routes} />
                </div>
            )}

            {routeModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-xl rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{editingRoute ? 'Edit Route' : 'Create Route'}</h3>
                            <button type="button" onClick={() => setRouteModalOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-4 w-4" /></button>
                        </div>
                        <form onSubmit={submitRoute} className="mt-5 space-y-4">
                            <div className="grid sm:grid-cols-2 gap-4">
                                <FormField label="Route Name" required error={routeForm.errors.name}>
                                    <input type="text" value={routeForm.data.name} onChange={(e) => routeForm.setData('name', e.target.value)} placeholder="e.g. North City Express" className="erp-input" />
                                </FormField>
                                <FormField label="Route Code" required error={routeForm.errors.code}>
                                    <input type="text" value={routeForm.data.code} onChange={(e) => routeForm.setData('code', e.target.value)} placeholder="e.g. RT-01" className="erp-input" />
                                </FormField>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-4">
                                <FormField label="Starting Location" required error={routeForm.errors.starting_location}>
                                    <input type="text" value={routeForm.data.starting_location} onChange={(e) => routeForm.setData('starting_location', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Destination" required error={routeForm.errors.destination}>
                                    <input type="text" value={routeForm.data.destination} onChange={(e) => routeForm.setData('destination', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>
                            <div className="grid sm:grid-cols-3 gap-4">
                                <FormField label="Assign Vehicle">
                                    <select value={routeForm.data.vehicle_id} onChange={(e) => routeForm.setData('vehicle_id', e.target.value)} className="erp-input">
                                        <option value="">None</option>
                                        {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration_number} ({v.seating_capacity})</option>)}
                                    </select>
                                </FormField>
                                <FormField label="Assign Driver">
                                    <select value={routeForm.data.driver_id} onChange={(e) => routeForm.setData('driver_id', e.target.value)} className="erp-input">
                                        <option value="">None</option>
                                        {drivers.map((d) => <option key={d.id} value={d.id}>{d.full_name}</option>)}
                                    </select>
                                </FormField>
                                <FormField label="Status" required>
                                    <select value={routeForm.data.status} onChange={(e) => routeForm.setData('status', e.target.value)} className="erp-input">
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                        <option value="suspended">Suspended</option>
                                    </select>
                                </FormField>
                            </div>
                            <div className="flex justify-end gap-2.5 pt-2">
                                <Button variant="secondary" onClick={() => setRouteModalOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={routeForm.processing}>{editingRoute ? 'Save Changes' : 'Create Route'}</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {stopRoute && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-md rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Add Stop — {stopRoute.name}</h3>
                            <button type="button" onClick={() => setStopRoute(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-4 w-4" /></button>
                        </div>
                        <form onSubmit={submitStop} className="mt-4 space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Stop Name" required error={stopForm.errors.stop_name}>
                                    <input type="text" value={stopForm.data.stop_name} onChange={(e) => stopForm.setData('stop_name', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Stop Code" required error={stopForm.errors.stop_code}>
                                    <input type="text" value={stopForm.data.stop_code} onChange={(e) => stopForm.setData('stop_code', e.target.value)} placeholder="e.g. S1" className="erp-input" />
                                </FormField>
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <FormField label="Pickup Time" required>
                                    <input type="time" value={stopForm.data.pickup_time} onChange={(e) => stopForm.setData('pickup_time', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Drop Time" required>
                                    <input type="time" value={stopForm.data.drop_time} onChange={(e) => stopForm.setData('drop_time', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Sequence #" required>
                                    <input type="number" min="1" value={stopForm.data.stop_order} onChange={(e) => stopForm.setData('stop_order', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <Button variant="secondary" onClick={() => setStopRoute(null)}>Cancel</Button>
                                <Button type="submit" loading={stopForm.processing}>Add Stop</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteRoute)}
                title="Delete Route"
                message={`Delete route "${deleteRoute?.name}"?`}
                confirmLabel="Delete"
                processing={deleting}
                onCancel={() => setDeleteRoute(null)}
                onConfirm={() => {
                    setDeleting(true);
                    router.delete(`/admin/transport/routes/${deleteRoute.id}`, {
                        onFinish: () => { setDeleting(false); setDeleteRoute(null); },
                    });
                }}
            />
        </AdminLayout>
    );
}
