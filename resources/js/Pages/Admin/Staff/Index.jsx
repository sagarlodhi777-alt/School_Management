import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { Briefcase, Building2, Eye, Plus, Search, Trash2, Users, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function StaffIndex({
    staff,
    departments = [],
    designations = [],
    unlinkedTeachers = [],
    unlinkedAccountants = [],
    filters,
}) {
    const [search, setSearch] = useState(filters?.search || '');
    const [deptFilter, setDeptFilter] = useState(filters?.department_id || '');
    const [catFilter, setCatFilter] = useState(filters?.staff_category || '');
    const [modalOpen, setModalOpen] = useState(false);
    const [deptModalOpen, setDeptModalOpen] = useState(false);
    const [desigModalOpen, setDesigModalOpen] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        employee_id: '',
        teacher_id: '',
        accountant_id: '',
        department_id: departments[0]?.id || '',
        designation_id: designations[0]?.id || '',
        staff_category: 'non_teaching',
        employment_type: 'full_time',
        status: 'active',
        full_name: '',
        gender: 'male',
        date_of_birth: '',
        email: '',
        mobile_number: '',
        joining_date: new Date().toISOString().slice(0, 10),
        qualification: '',
        experience_years: 0,
        basic_salary: 0,
    });

    const deptForm = useForm({ name: '', code: '', description: '', status: 'active' });
    const desigForm = useForm({ name: '', code: '', is_teaching: false, description: '', status: 'active' });

    const applyFilters = (nextSearch = search, nextDept = deptFilter, nextCat = catFilter) => {
        router.get('/admin/staff', {
            search: nextSearch || undefined,
            department_id: nextDept || undefined,
            staff_category: nextCat || undefined,
        }, { preserveState: true, replace: true });
    };

    const handleTeacherLink = (teacherId) => {
        const t = unlinkedTeachers.find((x) => String(x.id) === String(teacherId));
        if (!t) {
            setData('teacher_id', '');
            return;
        }
        setData({
            ...data,
            teacher_id: t.id,
            accountant_id: '',
            staff_category: 'teaching',
            full_name: t.name,
            email: t.email,
            mobile_number: t.phone || '0000000000',
            employee_id: t.employee_id || '',
        });
    };

    const handleAccountantLink = (accountantId) => {
        const a = unlinkedAccountants.find((x) => String(x.id) === String(accountantId));
        if (!a) {
            setData('accountant_id', '');
            return;
        }
        setData({
            ...data,
            accountant_id: a.id,
            teacher_id: '',
            staff_category: 'non_teaching',
            full_name: a.name,
            email: a.email,
            mobile_number: a.phone || '0000000000',
            employee_id: a.employee_id || '',
        });
    };

    return (
        <AdminLayout
            title="Staff Directory"
            subtitle="Manage teaching and non-teaching staff, departments, and designations"
            actions={
                <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" icon={Building2} onClick={() => setDeptModalOpen(true)}>Departments</Button>
                    <Button variant="secondary" icon={Briefcase} onClick={() => setDesigModalOpen(true)}>Designations</Button>
                    <Button icon={Plus} onClick={() => setModalOpen(true)}>Add Staff</Button>
                </div>
            }
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); applyFilters(e.target.value, deptFilter, catFilter); }}
                        placeholder="Search by name, employee ID, or email..."
                        className="erp-input pl-10"
                    />
                </div>
                <select value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); applyFilters(search, e.target.value, catFilter); }} className="erp-input w-full sm:w-48">
                    <option value="">All Departments</option>
                    {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <select value={catFilter} onChange={(e) => { setCatFilter(e.target.value); applyFilters(search, deptFilter, e.target.value); }} className="erp-input w-full sm:w-44">
                    <option value="">All Categories</option>
                    <option value="teaching">Teaching</option>
                    <option value="non_teaching">Non-Teaching</option>
                </select>
            </div>

            <DataTable
                columns={[
                    { key: 'staff', label: 'Employee' },
                    { key: 'emp_id', label: 'Employee ID' },
                    { key: 'dept', label: 'Department / Designation' },
                    { key: 'salary', label: 'Basic Salary' },
                    { key: 'status', label: 'Status' },
                    { key: 'actions', label: 'Profile', className: 'text-right' },
                ]}
                isEmpty={staff.data.length === 0}
                emptyState={
                    <EmptyState
                        icon={Users}
                        title="No staff records found"
                        description="Add teaching or non-teaching staff members, or link existing Teachers/Accountants."
                        action={<Button icon={Plus} onClick={() => setModalOpen(true)}>Add Staff</Button>}
                    />
                }
                paginationLinks={staff.links}
                paginationMeta={{ from: staff.from, to: staff.to, total: staff.total }}
            >
                {staff.data.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                        <td className="px-4 py-3.5">
                            <p className="font-semibold text-slate-900 dark:text-white">{s.full_name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{s.email} · {s.staff_category.replace('_', ' ')}</p>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-700 dark:text-slate-300">{s.employee_id}</td>
                        <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                            <div className="font-semibold text-slate-800 dark:text-slate-200">{s.department?.name || '—'}</div>
                            <div>{s.designation?.name || '—'}</div>
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white tabular-nums">${Number(s.basic_salary).toFixed(2)}</td>
                        <td className="px-4 py-3.5"><StatusBadge status={s.status} /></td>
                        <td className="px-4 py-3.5 text-right">
                            <Link
                                href={`/admin/staff/${s.id}`}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/50"
                            >
                                <Eye className="h-3.5 w-3.5" />
                                <span>Manage</span>
                            </Link>
                        </td>
                    </tr>
                ))}
            </DataTable>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
                    <div className="w-full max-w-2xl rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 my-8">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Add Staff Member</h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-4 w-4" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); post('/admin/staff', { onSuccess: () => { reset(); setModalOpen(false); } }); }} className="mt-5 space-y-4">
                            {(unlinkedTeachers.length > 0 || unlinkedAccountants.length > 0) && (
                                <div className="grid sm:grid-cols-2 gap-4 rounded-xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200/70 dark:border-blue-900 p-3.5">
                                    <FormField label="Link Existing Teacher (optional)">
                                        <select value={data.teacher_id} onChange={(e) => handleTeacherLink(e.target.value)} className="erp-input">
                                            <option value="">Create standalone / none</option>
                                            {unlinkedTeachers.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.email})</option>)}
                                        </select>
                                    </FormField>
                                    <FormField label="Link Existing Accountant (optional)">
                                        <select value={data.accountant_id} onChange={(e) => handleAccountantLink(e.target.value)} className="erp-input">
                                            <option value="">None</option>
                                            {unlinkedAccountants.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.email})</option>)}
                                        </select>
                                    </FormField>
                                </div>
                            )}

                            <div className="grid sm:grid-cols-3 gap-4">
                                <FormField label="Full Name" required error={errors.full_name}>
                                    <input type="text" value={data.full_name} onChange={(e) => setData('full_name', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Email" required error={errors.email}>
                                    <input type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Mobile Number" required error={errors.mobile_number}>
                                    <input type="text" value={data.mobile_number} onChange={(e) => setData('mobile_number', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-4">
                                <FormField label="Employee ID (auto if blank)" error={errors.employee_id}>
                                    <input type="text" value={data.employee_id} onChange={(e) => setData('employee_id', e.target.value)} placeholder="Auto-generated" className="erp-input" />
                                </FormField>
                                <FormField label="Category" required>
                                    <select value={data.staff_category} onChange={(e) => setData('staff_category', e.target.value)} className="erp-input">
                                        <option value="teaching">Teaching</option>
                                        <option value="non_teaching">Non-Teaching</option>
                                    </select>
                                </FormField>
                                <FormField label="Employment Type" required>
                                    <select value={data.employment_type} onChange={(e) => setData('employment_type', e.target.value)} className="erp-input">
                                        <option value="full_time">Full-Time</option>
                                        <option value="part_time">Part-Time</option>
                                        <option value="contract">Contract</option>
                                        <option value="temporary">Temporary</option>
                                    </select>
                                </FormField>
                            </div>

                            <div className="grid sm:grid-cols-4 gap-4">
                                <FormField label="Department">
                                    <select value={data.department_id} onChange={(e) => setData('department_id', e.target.value)} className="erp-input">
                                        <option value="">Select</option>
                                        {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                                    </select>
                                </FormField>
                                <FormField label="Designation">
                                    <select value={data.designation_id} onChange={(e) => setData('designation_id', e.target.value)} className="erp-input">
                                        <option value="">Select</option>
                                        {designations.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                                    </select>
                                </FormField>
                                <FormField label="Joining Date" required>
                                    <input type="date" value={data.joining_date} onChange={(e) => setData('joining_date', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Basic Salary" required error={errors.basic_salary}>
                                    <input type="number" step="0.01" value={data.basic_salary} onChange={(e) => setData('basic_salary', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>

                            <div className="flex justify-end gap-2.5 pt-2">
                                <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={processing}>Save Staff</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {deptModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-lg rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Departments</h3>
                            <button type="button" onClick={() => setDeptModalOpen(false)}><X className="h-4 w-4 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); deptForm.post('/admin/staff/departments', { onSuccess: () => deptForm.reset() }); }} className="grid grid-cols-3 gap-2">
                            <input type="text" placeholder="Name" value={deptForm.data.name} onChange={(e) => deptForm.setData('name', e.target.value)} className="erp-input" />
                            <input type="text" placeholder="Code" value={deptForm.data.code} onChange={(e) => deptForm.setData('code', e.target.value)} className="erp-input" />
                            <Button type="submit" loading={deptForm.processing}>Add</Button>
                        </form>
                        <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                            {departments.map((d) => (
                                <div key={d.id} className="py-2 flex items-center justify-between">
                                    <span className="font-medium text-slate-800 dark:text-slate-200">{d.name} ({d.code}) · {d.staff_members_count} staff</span>
                                    <button type="button" onClick={() => router.delete(`/admin/staff/departments/${d.id}`)} className="text-rose-600 p-1"><Trash2 className="h-3.5 w-3.5" /></button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {desigModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-lg rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Designations</h3>
                            <button type="button" onClick={() => setDesigModalOpen(false)}><X className="h-4 w-4 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); desigForm.post('/admin/staff/designations', { onSuccess: () => desigForm.reset() }); }} className="grid grid-cols-3 gap-2">
                            <input type="text" placeholder="Name" value={desigForm.data.name} onChange={(e) => desigForm.setData('name', e.target.value)} className="erp-input" />
                            <input type="text" placeholder="Code" value={desigForm.data.code} onChange={(e) => desigForm.setData('code', e.target.value)} className="erp-input" />
                            <Button type="submit" loading={desigForm.processing}>Add</Button>
                        </form>
                        <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                            {designations.map((d) => (
                                <div key={d.id} className="py-2 flex items-center justify-between">
                                    <span className="font-medium text-slate-800 dark:text-slate-200">{d.name} ({d.code}) · {d.staff_members_count} staff</span>
                                    <button type="button" onClick={() => router.delete(`/admin/staff/designations/${d.id}`)} className="text-rose-600 p-1"><Trash2 className="h-3.5 w-3.5" /></button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
