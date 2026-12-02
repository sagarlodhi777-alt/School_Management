import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { ArrowUpRight, Eye, Plus, Search, Users, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Pagination from '../../../Components/UI/Pagination';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function StudentsIndex({ students, academicYears, classes, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [classFilter, setClassFilter] = useState(filters.school_class_id || '');
    const [admitOpen, setAdmitOpen] = useState(false);
    const [promoteOpen, setPromoteOpen] = useState(false);

    const currentYearId = academicYears.find((y) => y.is_current)?.id || academicYears[0]?.id || '';

    const admitForm = useForm({
        name: '',
        email: '',
        password: '',
        status: 'active',
        admission_no: '',
        registration_number: '',
        phone: '',
        date_of_birth: '',
        gender: '',
        admission_date: new Date().toISOString().slice(0, 10),
        blood_group: '',
        address: '',
        guardian_name: '',
        guardian_phone: '',
        guardian_relation: '',
        academic_year_id: currentYearId,
        school_class_id: '',
        section_id: '',
        roll_number: '',
    });

    const promoteForm = useForm({
        from_academic_year_id: currentYearId,
        to_academic_year_id: '',
        to_school_class_id: '',
        to_section_id: '',
        student_ids: [],
    });

    const applyFilters = (nextSearch = search, nextStatus = statusFilter, nextClass = classFilter) => {
        router.get('/admin/students', {
            search: nextSearch || undefined,
            status: nextStatus || undefined,
            school_class_id: nextClass || undefined,
        }, { preserveState: true, replace: true });
    };

    const admitSections = classes.find((c) => String(c.id) === String(admitForm.data.school_class_id))?.sections || [];
    const promoteSections = classes.find((c) => String(c.id) === String(promoteForm.data.to_school_class_id))?.sections || [];

    const handleAdmit = (e) => {
        e.preventDefault();
        admitForm.post('/admin/students', {
            onSuccess: () => {
                admitForm.reset();
                setAdmitOpen(false);
            },
        });
    };

    const handlePromote = (e) => {
        e.preventDefault();
        promoteForm.post('/admin/students/promote', {
            onSuccess: () => {
                promoteForm.reset();
                setPromoteOpen(false);
            },
        });
    };

    const togglePromoteStudent = (id) => {
        const exists = promoteForm.data.student_ids.includes(id);
        promoteForm.setData(
            'student_ids',
            exists
                ? promoteForm.data.student_ids.filter((item) => item !== id)
                : [...promoteForm.data.student_ids, id],
        );
    };

    return (
        <AdminLayout
            title="Student Management"
            subtitle="Admit students, allocate classes & sections, promote, and manage profiles"
            actions={
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setPromoteOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                    >
                        <ArrowUpRight className="h-4 w-4" />
                        <span>Promote Students</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setAdmitOpen(true)}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0b1736] px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-900 transition shadow-xs"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Admit Student</span>
                    </button>
                </div>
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
                                applyFilters(e.target.value, statusFilter, classFilter);
                            }}
                            placeholder="Search name, email, admission no, registration no..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
                        />
                    </div>
                    <select
                        value={classFilter}
                        onChange={(e) => {
                            setClassFilter(e.target.value);
                            applyFilters(search, statusFilter, e.target.value);
                        }}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
                    >
                        <option value="">All Classes</option>
                        {classes.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            applyFilters(search, e.target.value, classFilter);
                        }}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
                    >
                        <option value="">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="transferred">Transferred</option>
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3.5">Student</th>
                                <th className="px-5 py-3.5">Admission / Reg No</th>
                                <th className="px-5 py-3.5">Current Class & Section</th>
                                <th className="px-5 py-3.5">Phone</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Profile</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {students.data.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                                        <Users className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                                        <p className="font-medium text-slate-700">No students found</p>
                                    </td>
                                </tr>
                            ) : (
                                students.data.map((student) => {
                                    const enr = student.current_enrollment;
                                    return (
                                        <tr key={student.id} className="hover:bg-slate-50/70">
                                            <td className="px-5 py-3.5">
                                                <p className="font-semibold text-slate-900">{student.name}</p>
                                                <p className="text-xs text-slate-500">{student.email}</p>
                                            </td>
                                            <td className="px-5 py-3.5 font-mono text-xs text-slate-700">
                                                <div>{student.admission_no || '—'}</div>
                                                <div className="text-slate-400">{student.registration_number || '—'}</div>
                                            </td>
                                            <td className="px-5 py-3.5 text-slate-700">
                                                {enr ? (
                                                    <span>
                                                        {enr.school_class?.name} - {enr.section?.name}
                                                        {enr.roll_number ? ` (Roll #${enr.roll_number})` : ''}
                                                    </span>
                                                ) : (
                                                    <span className="text-xs text-slate-400">Not allocated</span>
                                                )}
                                            </td>
                                            <td className="px-5 py-3.5 text-slate-600">{student.phone || '—'}</td>
                                            <td className="px-5 py-3.5"><StatusBadge status={student.status} /></td>
                                            <td className="px-5 py-3.5 text-right">
                                                <Link
                                                    href={`/admin/students/${student.id}`}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                    <span>Manage</span>
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination links={students.links} meta={students} />
            </div>

            {admitOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setAdmitOpen(false)} />
                    <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                            <h3 className="text-base font-bold text-slate-900">New Student Admission</h3>
                            <button type="button" onClick={() => setAdmitOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleAdmit} className="mt-5 space-y-4">
                            <div className="grid sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                                    <input
                                        type="text"
                                        value={admitForm.data.name}
                                        onChange={(e) => admitForm.setData('name', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                    {admitForm.errors.name && <p className="mt-1 text-xs text-rose-600">{admitForm.errors.name}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Portal Email *</label>
                                    <input
                                        type="email"
                                        value={admitForm.data.email}
                                        onChange={(e) => admitForm.setData('email', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                    {admitForm.errors.email && <p className="mt-1 text-xs text-rose-600">{admitForm.errors.email}</p>}
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Portal Password *</label>
                                    <input
                                        type="password"
                                        value={admitForm.data.password}
                                        onChange={(e) => admitForm.setData('password', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                    {admitForm.errors.password && <p className="mt-1 text-xs text-rose-600">{admitForm.errors.password}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Admission No (auto if blank)</label>
                                    <input
                                        type="text"
                                        value={admitForm.data.admission_no}
                                        onChange={(e) => admitForm.setData('admission_no', e.target.value)}
                                        placeholder="ADM-2026-0001"
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                    {admitForm.errors.admission_no && <p className="mt-1 text-xs text-rose-600">{admitForm.errors.admission_no}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Registration No (auto if blank)</label>
                                    <input
                                        type="text"
                                        value={admitForm.data.registration_number}
                                        onChange={(e) => admitForm.setData('registration_number', e.target.value)}
                                        placeholder="REG-2026-0001"
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                    {admitForm.errors.registration_number && <p className="mt-1 text-xs text-rose-600">{admitForm.errors.registration_number}</p>}
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                                    <input
                                        type="text"
                                        value={admitForm.data.phone}
                                        onChange={(e) => admitForm.setData('phone', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth</label>
                                    <input
                                        type="date"
                                        value={admitForm.data.date_of_birth}
                                        onChange={(e) => admitForm.setData('date_of_birth', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
                                    <select
                                        value={admitForm.data.gender}
                                        onChange={(e) => admitForm.setData('gender', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="">Select</option>
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Guardian Name</label>
                                    <input
                                        type="text"
                                        value={admitForm.data.guardian_name}
                                        onChange={(e) => admitForm.setData('guardian_name', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Guardian Phone</label>
                                    <input
                                        type="text"
                                        value={admitForm.data.guardian_phone}
                                        onChange={(e) => admitForm.setData('guardian_phone', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Relation</label>
                                    <input
                                        type="text"
                                        value={admitForm.data.guardian_relation}
                                        onChange={(e) => admitForm.setData('guardian_relation', e.target.value)}
                                        placeholder="Father / Mother"
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                                    Initial Class & Section Allocation (Optional)
                                </p>
                                <div className="grid sm:grid-cols-4 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Year</label>
                                        <select
                                            value={admitForm.data.academic_year_id}
                                            onChange={(e) => admitForm.setData('academic_year_id', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
                                        >
                                            <option value="">None</option>
                                            {academicYears.map((y) => (
                                                <option key={y.id} value={y.id}>{y.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1">Class</label>
                                        <select
                                            value={admitForm.data.school_class_id}
                                            onChange={(e) => admitForm.setData({ ...admitForm.data, school_class_id: e.target.value, section_id: '' })}
                                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
                                        >
                                            <option value="">Select Class</option>
                                            {classes.map((c) => (
                                                <option key={c.id} value={c.id}>{c.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1">Section</label>
                                        <select
                                            value={admitForm.data.section_id}
                                            onChange={(e) => admitForm.setData('section_id', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
                                        >
                                            <option value="">Select Section</option>
                                            {admitSections.map((s) => (
                                                <option key={s.id} value={s.id}>{s.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1">Roll No</label>
                                        <input
                                            type="text"
                                            value={admitForm.data.roll_number}
                                            onChange={(e) => admitForm.setData('roll_number', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-2 flex justify-end gap-2.5">
                                <button type="button" onClick={() => setAdmitOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                    Cancel
                                </button>
                                <button type="submit" disabled={admitForm.processing} className="rounded-xl bg-[#0b1736] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 disabled:opacity-60">
                                    {admitForm.processing ? 'Admitting...' : 'Admit Student'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {promoteOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setPromoteOpen(false)} />
                    <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                            <h3 className="text-base font-bold text-slate-900">Promote Students</h3>
                            <button type="button" onClick={() => setPromoteOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handlePromote} className="mt-5 space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">From Academic Year</label>
                                    <select
                                        value={promoteForm.data.from_academic_year_id}
                                        onChange={(e) => promoteForm.setData('from_academic_year_id', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                                    >
                                        <option value="">Select Year</option>
                                        {academicYears.map((y) => (
                                            <option key={y.id} value={y.id}>{y.name}</option>
                                        ))}
                                    </select>
                                    {promoteForm.errors.from_academic_year_id && <p className="mt-1 text-xs text-rose-600">{promoteForm.errors.from_academic_year_id}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">To Academic Year</label>
                                    <select
                                        value={promoteForm.data.to_academic_year_id}
                                        onChange={(e) => promoteForm.setData('to_academic_year_id', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                                    >
                                        <option value="">Select Year</option>
                                        {academicYears.map((y) => (
                                            <option key={y.id} value={y.id}>{y.name}</option>
                                        ))}
                                    </select>
                                    {promoteForm.errors.to_academic_year_id && <p className="mt-1 text-xs text-rose-600">{promoteForm.errors.to_academic_year_id}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Target Class</label>
                                    <select
                                        value={promoteForm.data.to_school_class_id}
                                        onChange={(e) => promoteForm.setData({ ...promoteForm.data, to_school_class_id: e.target.value, to_section_id: '' })}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                                    >
                                        <option value="">Select Class</option>
                                        {classes.map((c) => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Target Section</label>
                                    <select
                                        value={promoteForm.data.to_section_id}
                                        onChange={(e) => promoteForm.setData('to_section_id', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
                                    >
                                        <option value="">Select Section</option>
                                        {promoteSections.map((s) => (
                                            <option key={s.id} value={s.id}>{s.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Select Students</label>
                                <div className="max-h-44 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
                                    {students.data.map((s) => (
                                        <label key={s.id} className="flex items-center gap-2.5 px-3 py-2 text-sm cursor-pointer hover:bg-slate-50">
                                            <input
                                                type="checkbox"
                                                checked={promoteForm.data.student_ids.includes(s.id)}
                                                onChange={() => togglePromoteStudent(s.id)}
                                                className="h-4 w-4 rounded border-slate-300 text-blue-600"
                                            />
                                            <span className="font-medium text-slate-800">{s.name}</span>
                                            <span className="text-xs text-slate-400">({s.admission_no})</span>
                                        </label>
                                    ))}
                                </div>
                                {promoteForm.errors.student_ids && <p className="mt-1 text-xs text-rose-600">{promoteForm.errors.student_ids}</p>}
                            </div>

                            <div className="pt-2 flex justify-end gap-2.5">
                                <button type="button" onClick={() => setPromoteOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                    Cancel
                                </button>
                                <button type="submit" disabled={promoteForm.processing} className="rounded-xl bg-[#0b1736] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 disabled:opacity-60">
                                    {promoteForm.processing ? 'Promoting...' : 'Promote Selected'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}

