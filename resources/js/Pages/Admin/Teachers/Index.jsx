import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { Eye, Plus, Search, UserCheck, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Pagination from '../../../Components/UI/Pagination';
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
                <button
                    type="button"
                    onClick={() => setAddOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0b1736] px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-900 transition shadow-xs"
                >
                    <Plus className="h-4 w-4" />
                    <span>Add Teacher</span>
                </button>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-wrap items-center gap-3">
                    <div className="relative flex-1 min-w-[220px]">
                        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                applyFilters(e.target.value, statusFilter);
                            }}
                            placeholder="Search name, email, employee ID, department..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            applyFilters(search, e.target.value);
                        }}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
                    >
                        <option value="">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3.5">Teacher</th>
                                <th className="px-5 py-3.5">Employee ID</th>
                                <th className="px-5 py-3.5">Department</th>
                                <th className="px-5 py-3.5">Assignments</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Profile</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {teachers.data.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                                        <UserCheck className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                                        <p className="font-medium text-slate-700">No teachers found</p>
                                    </td>
                                </tr>
                            ) : (
                                teachers.data.map((teacher) => (
                                    <tr key={teacher.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-3.5">
                                            <p className="font-semibold text-slate-900">{teacher.name}</p>
                                            <p className="text-xs text-slate-500">{teacher.email}</p>
                                        </td>
                                        <td className="px-5 py-3.5 font-mono text-xs text-slate-700">{teacher.employee_id || '—'}</td>
                                        <td className="px-5 py-3.5 text-slate-700">{teacher.department || '—'}</td>
                                        <td className="px-5 py-3.5 text-xs text-slate-600">
                                            {teacher.subject_assignments_count} subject(s) · {teacher.class_teacher_assignments_count} class(es)
                                        </td>
                                        <td className="px-5 py-3.5"><StatusBadge status={teacher.status} /></td>
                                        <td className="px-5 py-3.5 text-right">
                                            <Link
                                                href={`/admin/teachers/${teacher.id}`}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                            >
                                                <Eye className="h-3.5 w-3.5" />
                                                <span>Manage</span>
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination links={teachers.links} meta={teachers} />
            </div>

            {addOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setAddOpen(false)} />
                    <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                            <h3 className="text-base font-bold text-slate-900">Add New Teacher</h3>
                            <button type="button" onClick={() => setAddOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                            <div className="grid sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                                    <input type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                    {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Portal Email *</label>
                                    <input type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                    {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Portal Password *</label>
                                    <input type="password" value={data.password} onChange={(e) => setData('password', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                    {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Employee ID (auto if blank)</label>
                                    <input type="text" value={data.employee_id} onChange={(e) => setData('employee_id', e.target.value)} placeholder="TCH-0001" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                                    <input type="text" value={data.phone} onChange={(e) => setData('phone', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                                    <input type="text" value={data.department} onChange={(e) => setData('department', e.target.value)} placeholder="Mathematics" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Qualification</label>
                                    <input type="text" value={data.qualification} onChange={(e) => setData('qualification', e.target.value)} placeholder="M.Sc, B.Ed" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Joining Date</label>
                                    <input type="date" value={data.joining_date} onChange={(e) => setData('joining_date', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                </div>
                            </div>

                            <div className="pt-2 flex justify-end gap-2.5">
                                <button type="button" onClick={() => setAddOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
                                <button type="submit" disabled={processing} className="rounded-xl bg-[#0b1736] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 disabled:opacity-60">
                                    {processing ? 'Saving...' : 'Create Teacher'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}

