import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Bus, Edit2, Plus, Search, Trash2, Wrench, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import Card, { CardHeader } from '../../../Components/UI/Card';
import ConfirmModal from '../../../Components/UI/ConfirmModal';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function TransportVehicles({ vehicles, maintenances = [], filters }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [statusFilter, setStatusFilter] = useState(filters?.status || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [maintOpen, setMaintOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteItem, setDeleteItem] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        registration_number: '',
        name: '',
        vehicle_type: 'bus',
        manufacturer: '',
        model: '',
        manufacturing_year: '',
        seating_capacity: 40,
        fuel_type: 'diesel',
        color: '',
        insurance_expiry_date: '',
        fitness_expiry_date: '',
        permit_expiry_date: '',
        pollution_expiry_date: '',
        purchase_date: '',
        status: 'active',
        remarks: '',
    });

    const maintForm = useForm({
        vehicle_id: vehicles.data[0]?.id || '',
        maintenance_date: new Date().toISOString().slice(0, 10),
        service_type: '',
        service_provider: '',
        cost: '',
        next_service_date: '',
        status: 'scheduled',
        remarks: '',
    });

    const applyFilters = (nextSearch = search, nextStatus = statusFilter) => {
        router.get('/admin/transport/vehicles', {
            search: nextSearch || undefined,
            status: nextStatus || undefined,
        }, { preserveState: true, replace: true });
    };

    const openCreate = () => {
        setEditingItem(null);
        reset();
        clearErrors();
        setModalOpen(true);
    };

    const openEdit = (v) => {
        setEditingItem(v);
        clearErrors();
        setData({
            registration_number: v.registration_number,
            name: v.name,
            vehicle_type: v.vehicle_type,
            manufacturer: v.manufacturer || '',
            model: v.model || '',
            manufacturing_year: v.manufacturing_year || '',
            seating_capacity: v.seating_capacity,
            fuel_type: v.fuel_type,
            color: v.color || '',
            insurance_expiry_date: v.insurance_expiry_date || '',
            fitness_expiry_date: v.fitness_expiry_date || '',
            permit_expiry_date: v.permit_expiry_date || '',
            pollution_expiry_date: v.pollution_expiry_date || '',
            purchase_date: v.purchase_date || '',
            status: v.status,
            remarks: v.remarks || '',
        });
        setModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingItem) {
            put(`/admin/transport/vehicles/${editingItem.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/admin/transport/vehicles', { onSuccess: () => { reset(); setModalOpen(false); } });
        }
    };

    const handleDelete = () => {
        if (!deleteItem) return;
        setDeleting(true);
        router.delete(`/admin/transport/vehicles/${deleteItem.id}`, {
            onFinish: () => {
                setDeleting(false);
                setDeleteItem(null);
            },
        });
    };

    return (
        <AdminLayout
            title="Vehicles & Maintenance"
            subtitle="Manage school fleet vehicles, capacities, compliance dates, and service logs"
            actions={
                <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" icon={Wrench} onClick={() => setMaintOpen(true)}>
                        Log Maintenance
                    </Button>
                    <Button icon={Plus} onClick={openCreate}>
                        Add Vehicle
                    </Button>
                </div>
            }
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); applyFilters(e.target.value, statusFilter); }}
                        placeholder="Search by registration, name, model..."
                        className="erp-input pl-10"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value); applyFilters(search, e.target.value); }}
                    className="erp-input w-full sm:w-48"
                >
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="under_maintenance">Under Maintenance</option>
                    <option value="retired">Retired</option>
                </select>
            </div>

            <DataTable
                columns={[
                    { key: 'vehicle', label: 'Vehicle' },
                    { key: 'reg', label: 'Registration' },
                    { key: 'capacity', label: 'Capacity' },
                    { key: 'compliance', label: 'Insurance / Fitness' },
                    { key: 'status', label: 'Status' },
                    { key: 'actions', label: 'Actions', className: 'text-right' },
                ]}
                isEmpty={vehicles.data.length === 0}
                emptyState={
                    <EmptyState
                        icon={Bus}
                        title="No vehicles registered"
                        description="Add school buses or vans to start assigning routes and students."
                        action={<Button icon={Plus} onClick={openCreate}>Add Vehicle</Button>}
                    />
                }
                paginationLinks={vehicles.links}
                paginationMeta={{ from: vehicles.from, to: vehicles.to, total: vehicles.total }}
            >
                {vehicles.data.map((v) => (
                    <tr key={v.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                        <td className="px-4 py-3.5">
                            <p className="font-semibold text-slate-900 dark:text-white">{v.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{v.vehicle_type} · {v.fuel_type}</p>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">{v.registration_number}</td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 tabular-nums">
                            {v.active_allocations_count} / {v.seating_capacity} seats
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                            <div>Ins: {v.insurance_expiry_date || '—'}</div>
                            <div>Fit: {v.fitness_expiry_date || '—'}</div>
                        </td>
                        <td className="px-4 py-3.5"><StatusBadge status={v.status} /></td>
                        <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                                <button type="button" onClick={() => openEdit(v)} className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-700 dark:hover:text-blue-400">
                                    <Edit2 className="h-4 w-4" />
                                </button>
                                <button type="button" onClick={() => setDeleteItem(v)} className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-400">
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </td>
                    </tr>
                ))}
            </DataTable>

            <Card>
                <CardHeader icon={Wrench} title="Maintenance History" subtitle="Scheduled, completed, and overdue vehicle services" />
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {maintenances.length === 0 ? (
                        <p className="p-6 text-sm text-slate-500 dark:text-slate-400 text-center">No maintenance records logged yet.</p>
                    ) : (
                        maintenances.map((m) => (
                            <div key={m.id} className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm">
                                <div>
                                    <p className="font-semibold text-slate-900 dark:text-white">
                                        {m.vehicle?.registration_number} — {m.service_type}
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Date: {m.maintenance_date} · Cost: ${Number(m.cost).toFixed(2)} {m.service_provider ? `· ${m.service_provider}` : ''}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <StatusBadge status={m.status} />
                                    {m.status !== 'completed' && (
                                        <Button
                                            size="sm"
                                            variant="secondary"
                                            onClick={() => router.put(`/admin/transport/maintenances/${m.id}`, { status: 'completed' })}
                                        >
                                            Mark Completed
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </Card>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
                    <div className="w-full max-w-2xl rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 my-8">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{editingItem ? 'Edit Vehicle' : 'Add Vehicle'}</h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-4 w-4" /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                            <div className="grid sm:grid-cols-2 gap-4">
                                <FormField label="Registration Number" required error={errors.registration_number}>
                                    <input type="text" value={data.registration_number} onChange={(e) => setData('registration_number', e.target.value)} placeholder="e.g. KA-01-AB-1234" className="erp-input" />
                                </FormField>
                                <FormField label="Vehicle Name" required error={errors.name}>
                                    <input type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="e.g. School Bus 01" className="erp-input" />
                                </FormField>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-4">
                                <FormField label="Vehicle Type" required>
                                    <select value={data.vehicle_type} onChange={(e) => setData('vehicle_type', e.target.value)} className="erp-input">
                                        <option value="bus">Bus</option>
                                        <option value="van">Van</option>
                                        <option value="minibus">Minibus</option>
                                        <option value="car">Car</option>
                                        <option value="other">Other</option>
                                    </select>
                                </FormField>
                                <FormField label="Seating Capacity" required error={errors.seating_capacity}>
                                    <input type="number" min="1" max="120" value={data.seating_capacity} onChange={(e) => setData('seating_capacity', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Fuel Type" required>
                                    <select value={data.fuel_type} onChange={(e) => setData('fuel_type', e.target.value)} className="erp-input">
                                        <option value="diesel">Diesel</option>
                                        <option value="petrol">Petrol</option>
                                        <option value="cng">CNG</option>
                                        <option value="electric">Electric</option>
                                        <option value="hybrid">Hybrid</option>
                                    </select>
                                </FormField>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-4">
                                <FormField label="Manufacturer">
                                    <input type="text" value={data.manufacturer} onChange={(e) => setData('manufacturer', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Model">
                                    <input type="text" value={data.model} onChange={(e) => setData('model', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Status" required error={errors.status}>
                                    <select value={data.status} onChange={(e) => setData('status', e.target.value)} className="erp-input">
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                        <option value="under_maintenance">Under Maintenance</option>
                                        <option value="retired">Retired</option>
                                    </select>
                                </FormField>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-4">
                                <FormField label="Insurance Expiry">
                                    <input type="date" value={data.insurance_expiry_date} onChange={(e) => setData('insurance_expiry_date', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Fitness Expiry">
                                    <input type="date" value={data.fitness_expiry_date} onChange={(e) => setData('fitness_expiry_date', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>

                            <div className="flex justify-end gap-2.5 pt-2">
                                <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={processing}>{editingItem ? 'Save Changes' : 'Add Vehicle'}</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {maintOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-lg rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Log Vehicle Maintenance</h3>
                            <button type="button" onClick={() => setMaintOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-4 w-4" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); maintForm.post('/admin/transport/maintenances', { onSuccess: () => { maintForm.reset(); setMaintOpen(false); } }); }} className="mt-5 space-y-4">
                            <FormField label="Vehicle" required error={maintForm.errors.vehicle_id}>
                                <select value={maintForm.data.vehicle_id} onChange={(e) => maintForm.setData('vehicle_id', e.target.value)} className="erp-input">
                                    <option value="">Select vehicle</option>
                                    {vehicles.data.map((v) => <option key={v.id} value={v.id}>{v.name} ({v.registration_number})</option>)}
                                </select>
                            </FormField>
                            <div className="grid sm:grid-cols-2 gap-4">
                                <FormField label="Service Type" required error={maintForm.errors.service_type}>
                                    <input type="text" value={maintForm.data.service_type} onChange={(e) => maintForm.setData('service_type', e.target.value)} placeholder="e.g. Oil Change & Brake Check" className="erp-input" />
                                </FormField>
                                <FormField label="Cost" required error={maintForm.errors.cost}>
                                    <input type="number" step="0.01" value={maintForm.data.cost} onChange={(e) => maintForm.setData('cost', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-4">
                                <FormField label="Maintenance Date" required>
                                    <input type="date" value={maintForm.data.maintenance_date} onChange={(e) => maintForm.setData('maintenance_date', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Status" required>
                                    <select value={maintForm.data.status} onChange={(e) => maintForm.setData('status', e.target.value)} className="erp-input">
                                        <option value="scheduled">Scheduled</option>
                                        <option value="completed">Completed</option>
                                        <option value="overdue">Overdue</option>
                                    </select>
                                </FormField>
                            </div>
                            <div className="flex justify-end gap-2.5 pt-2">
                                <Button variant="secondary" onClick={() => setMaintOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={maintForm.processing}>Save Record</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteItem)}
                title="Delete Vehicle"
                message={`Are you sure you want to delete "${deleteItem?.name}" (${deleteItem?.registration_number})?`}
                confirmLabel="Delete"
                processing={deleting}
                onCancel={() => setDeleteItem(null)}
                onConfirm={handleDelete}
            />
        </AdminLayout>
    );
}
