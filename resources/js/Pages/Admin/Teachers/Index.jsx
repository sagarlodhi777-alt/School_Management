import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { Eye, Plus, Search, UserCheck, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function TeachersIndex({ teachers, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [addOpen, setAddOpen] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        status: 'active',
        employee_id: '',
        phone: '',
        department: '',
        qualification: '',
        joining_date: new Date().toISOString().slice(0, 10),
        specialization: '',
        gender: '',
        address: '',
    });

    const applyFilters = (nextSearch = search, nextStatus = statusFilter) => {
        router.get('/admin/teachers', {
            search: nextSearch || undefined,
            status: nextStatus || undefined,
        }, { preserveState: true, replace: true });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/admin/teachers', {
            onSuccess: () => {
                reset();
                setAddOpen(false);
            },
        });
    };

    return (
        <AdminLayout
            title="Teacher Management"
            subtitle="Manage faculty profiles, documents, subject & class teacher assignments"
            actions={
                <Button icon={Plus} onClick={() => setAddOpen(true)}>
                    Add Teacher
                </Button>
            }
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            applyFilters(e.target.value, statusFilter);
                        }}
                        placeholder="Search name, email, employee ID, department..."
                        className="erp-input pl-10"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value);
                        applyFilters(search, e.target.value);
                    }}
                    className="erp-input w-full sm:w-44"
                >
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>
            </div>

            <DataTable
                columns={[
                    { key: 'teacher', label: 'Teacher' },
                    { key: 'emp_id', label: 'Employee ID' },
                    { key: 'dept', label: 'Department' },
                    { key: 'assign', label: 'Assignments' },
                    { key: 'status', label: 'Status' },
                    { key: 'profile', label: 'Profile', className: 'text-right' },
                ]}
                isEmpty={teachers.data.length === 0}
                emptyState={
                    <EmptyState
                        icon={UserCheck}
                        title="No teachers found"
                        description="Add faculty members or adjust your search filters."
                    />
                }
                paginationLinks={teachers.links}
                paginationMeta={teachers}
            >
                {teachers.data.map((teacher) => (
                    <tr key={teacher.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-5 py-3.5">
                            <p className="font-semibold text-slate-900 dark:text-white">{teacher.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{teacher.email}</p>
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-slate-700 dark:text-slate-300">{teacher.employee_id || '—'}</td>
                        <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300">{teacher.department || '—'}</td>
                        <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                            {teacher.subject_assignments_count} subject(s) · {teacher.class_teacher_assignments_count} class(es)
                        </td>
                        <td className="px-5 py-3.5"><StatusBadge status={teacher.status} /></td>
                        <td className="px-5 py-3.5 text-right">
                            <Link
                                href={`/admin/teachers/${teacher.id}`}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                            >
                                <Eye className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                                <span>Manage</span>
                            </Link>
                        </td>
                    </tr>
                ))}
            </DataTable>

            {addOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-erp-fade-in">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setAddOpen(false)} />
                    <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[20px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 animate-erp-fade-up">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Add New Teacher</h3>
                            <button type="button" onClick={() => setAddOpen(false)} className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                            <div className="grid sm:grid-cols-2 gap-3.5">
                                <FormField label="Full Name" required error={errors.name}>
                                    <input type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Portal Email" required error={errors.email}>
                                    <input type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-3.5">
                                <FormField label="Portal Password" required error={errors.password}>
                                    <input type="password" value={data.password} onChange={(e) => setData('password', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Employee ID (auto if blank)" error={errors.employee_id}>
                                    <input type="text" value={data.employee_id} onChange={(e) => setData('employee_id', e.target.value)} placeholder="TCH-0001" className="erp-input" />
                                </FormField>
                                <FormField label="Phone" error={errors.phone}>
                                    <input type="text" value={data.phone} onChange={(e) => setData('phone', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-3.5">
                                <FormField label="Department" error={errors.department}>
                                    <input type="text" value={data.department} onChange={(e) => setData('department', e.target.value)} placeholder="Mathematics" className="erp-input" />
                                </FormField>
                                <FormField label="Qualification" error={errors.qualification}>
                                    <input type="text" value={data.qualification} onChange={(e) => setData('qualification', e.target.value)} placeholder="M.Sc, B.Ed" className="erp-input" />
                                </FormField>
                                <FormField label="Joining Date" error={errors.joining_date}>
                                    <input type="date" value={data.joining_date} onChange={(e) => setData('joining_date', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>

                            <div className="pt-2 flex justify-end gap-2.5">
                                <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={processing}>
                                    {processing ? 'Saving...' : 'Create Teacher'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
