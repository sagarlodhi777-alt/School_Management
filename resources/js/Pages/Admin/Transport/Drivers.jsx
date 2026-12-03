import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Download, Edit2, FileText, Plus, Search, Trash2, Upload, UserCheck, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import ConfirmModal from '../../../Components/UI/ConfirmModal';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function TransportDrivers({ drivers, filters }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [statusFilter, setStatusFilter] = useState(filters?.status || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [docDriver, setDocDriver] = useState(null);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteItem, setDeleteItem] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        full_name: '',
        contact_number: '',
        email: '',
        address: '',
        date_of_birth: '',
        license_number: '',
        license_expiry_date: '',
        joining_date: '',
        emergency_contact: '',
        experience_years: 2,
        status: 'active',
        notes: '',
    });

    const docForm = useForm({
        document_type: 'driving_license',
        title: '',
        file: null,
    });

    const applyFilters = (nextSearch = search, nextStatus = statusFilter) => {
        router.get('/admin/transport/drivers', {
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

    const openEdit = (d) => {
        setEditingItem(d);
        clearErrors();
        setData({
            full_name: d.full_name,
            contact_number: d.contact_number,
            email: d.email || '',
            address: d.address || '',
            date_of_birth: d.date_of_birth || '',
            license_number: d.license_number,
            license_expiry_date: d.license_expiry_date,
            joining_date: d.joining_date || '',
            emergency_contact: d.emergency_contact || '',
            experience_years: d.experience_years ?? 0,
            status: d.status,
            notes: d.notes || '',
        });
        setModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingItem) {
            put(`/admin/transport/drivers/${editingItem.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/admin/transport/drivers', { onSuccess: () => { reset(); setModalOpen(false); } });
        }
    };

    const handleDelete = () => {
        if (!deleteItem) return;
        setDeleting(true);
        router.delete(`/admin/transport/drivers/${deleteItem.id}`, {
            onFinish: () => {
                setDeleting(false);
                setDeleteItem(null);
            },
        });
    };

    return (
        <AdminLayout
            title="Drivers & Documents"
            subtitle="Manage fleet drivers, license validity, and secure verification documents"
            actions={<Button icon={Plus} onClick={openCreate}>Add Driver</Button>}
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); applyFilters(e.target.value, statusFilter); }}
                        placeholder="Search by driver name, license, or phone..."
                        className="erp-input pl-10"
                    />
                </div>
                <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); applyFilters(search, e.target.value); }} className="erp-input w-full sm:w-44">
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="on_leave">On Leave</option>
                    <option value="terminated">Terminated</option>
                </select>
            </div>

            <DataTable
                columns={[
                    { key: 'driver', label: 'Driver' },
                    { key: 'license', label: 'License & Expiry' },
                    { key: 'routes', label: 'Assigned Routes' },
                    { key: 'docs', label: 'Documents' },
                    { key: 'status', label: 'Status' },
                    { key: 'actions', label: 'Actions', className: 'text-right' },
                ]}
                isEmpty={drivers.data.length === 0}
                emptyState={
                    <EmptyState
                        icon={UserCheck}
                        title="No drivers registered"
                        description="Add qualified drivers with valid driving licenses."
                        action={<Button icon={Plus} onClick={openCreate}>Add Driver</Button>}
                    />
                }
                paginationLinks={drivers.links}
                paginationMeta={{ from: drivers.from, to: drivers.to, total: drivers.total }}
            >
                {drivers.data.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                        <td className="px-4 py-3.5">
                            <p className="font-semibold text-slate-900 dark:text-white">{d.full_name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{d.contact_number} · {d.experience_years} yrs exp</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                            <div className="font-mono font-semibold text-slate-800 dark:text-slate-200">{d.license_number}</div>
                            <div className="text-slate-500 dark:text-slate-400">Exp: {d.license_expiry_date}</div>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                            {d.routes?.length ? d.routes.map((r) => r.code).join(', ') : 'Unassigned'}
                        </td>
                        <td className="px-4 py-3.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                                {d.documents?.map((doc) => (
                                    <a
                                        key={doc.id}
                                        href={`/admin/transport/driver-documents/${doc.id}/download`}
                                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                                    >
                                        <Download className="h-3 w-3" />
                                        <span>{doc.title}</span>
                                    </a>
                                ))}
                                <button
                                    type="button"
                                    onClick={() => setDocDriver(d)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-blue-50 dark:bg-blue-950/50 px-2 py-1 text-[11px] font-semibold text-blue-700 dark:text-blue-400"
                                >
                                    <Upload className="h-3 w-3" />
                                    <span>Upload</span>
                                </button>
                            </div>
                        </td>
                        <td className="px-4 py-3.5"><StatusBadge status={d.status} /></td>
                        <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                                <button type="button" onClick={() => openEdit(d)} className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-700 dark:hover:text-blue-400">
                                    <Edit2 className="h-4 w-4" />
                                </button>
                                <button type="button" onClick={() => setDeleteItem(d)} className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-400">
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </td>
                    </tr>
                ))}
            </DataTable>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-xl rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{editingItem ? 'Edit Driver' : 'Add Driver'}</h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-4 w-4" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                            <div className="grid sm:grid-cols-2 gap-4">
                                <FormField label="Full Name" required error={errors.full_name}>
                                    <input type="text" value={data.full_name} onChange={(e) => setData('full_name', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Contact Number" required error={errors.contact_number}>
                                    <input type="text" value={data.contact_number} onChange={(e) => setData('contact_number', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-4">
                                <FormField label="Driving License Number" required error={errors.license_number}>
                                    <input type="text" value={data.license_number} onChange={(e) => setData('license_number', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="License Expiry Date" required error={errors.license_expiry_date}>
                                    <input type="date" value={data.license_expiry_date} onChange={(e) => setData('license_expiry_date', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>
                            <div className="grid sm:grid-cols-3 gap-4">
                                <FormField label="Experience (Years)" required>
                                    <input type="number" min="0" max="70" value={data.experience_years} onChange={(e) => setData('experience_years', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Emergency Contact">
                                    <input type="text" value={data.emergency_contact} onChange={(e) => setData('emergency_contact', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Status" required>
                                    <select value={data.status} onChange={(e) => setData('status', e.target.value)} className="erp-input">
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                        <option value="on_leave">On Leave</option>
                                        <option value="terminated">Terminated</option>
                                    </select>
                                </FormField>
                            </div>
                            <div className="flex justify-end gap-2.5 pt-2">
                                <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={processing}>{editingItem ? 'Save Changes' : 'Add Driver'}</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {docDriver && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-md rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Upload Document — {docDriver.full_name}</h3>
                            <button type="button" onClick={() => setDocDriver(null)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-4 w-4" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); docForm.post(`/admin/transport/drivers/${docDriver.id}/documents`, { forceFormData: true, onSuccess: () => { docForm.reset(); setDocDriver(null); } }); }} className="mt-4 space-y-4">
                            <FormField label="Document Type" required>
                                <select value={docForm.data.document_type} onChange={(e) => docForm.setData('document_type', e.target.value)} className="erp-input">
                                    <option value="driving_license">Driving License</option>
                                    <option value="identity_document">Identity Document</option>
                                    <option value="other">Other</option>
                                </select>
                            </FormField>
                            <FormField label="Title" required error={docForm.errors.title}>
                                <input type="text" value={docForm.data.title} onChange={(e) => docForm.setData('title', e.target.value)} placeholder="e.g. Heavy Vehicle License" className="erp-input" />
                            </FormField>
                            <FormField label="File (PDF/JPG/PNG, max 5MB)" required error={docForm.errors.file}>
                                <input type="file" onChange={(e) => docForm.setData('file', e.target.files[0])} className="w-full text-xs text-slate-600 dark:text-slate-300" />
                            </FormField>
                            <div className="flex justify-end gap-2 pt-2">
                                <Button variant="secondary" onClick={() => setDocDriver(null)}>Cancel</Button>
                                <Button type="submit" icon={FileText} loading={docForm.processing}>Upload</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteItem)}
                title="Delete Driver"
                message={`Are you sure you want to delete driver "${deleteItem?.full_name}"?`}
                confirmLabel="Delete"
                processing={deleting}
                onCancel={() => setDeleteItem(null)}
                onConfirm={handleDelete}
            />
        </AdminLayout>
    );
}
