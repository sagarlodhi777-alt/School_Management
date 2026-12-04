import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { ArrowUpRight, Eye, Plus, Search, Users, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function StudentsIndex({ students, academicYears = [], classes = [], filters }) {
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
                    <Button variant="secondary" size="sm" icon={ArrowUpRight} onClick={() => setPromoteOpen(true)}>
                        Promote Students
                    </Button>
                    <Button size="sm" icon={Plus} onClick={() => setAdmitOpen(true)}>
                        Admit Student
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
                        onChange={(e) => {
                            setSearch(e.target.value);
                            applyFilters(e.target.value, statusFilter, classFilter);
                        }}
                        placeholder="Search name, email, admission no, registration no..."
                        className="erp-input pl-10"
                    />
                </div>
                <select
                    value={classFilter}
                    onChange={(e) => {
                        setClassFilter(e.target.value);
                        applyFilters(search, statusFilter, e.target.value);
                    }}
                    className="erp-input w-full sm:w-44"
                >
                    <option value="">All Classes</option>
                    {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value);
                        applyFilters(search, e.target.value, classFilter);
                    }}
                    className="erp-input w-full sm:w-40"
                >
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="transferred">Transferred</option>
                </select>
            </div>

            <DataTable
                columns={[
                    { key: 'student', label: 'Student' },
                    { key: 'ids', label: 'Admission / Reg No' },
                    { key: 'class', label: 'Current Class & Section' },
                    { key: 'phone', label: 'Phone' },
                    { key: 'status', label: 'Status' },
                    { key: 'profile', label: 'Profile', className: 'text-right' },
                ]}
                isEmpty={students.data.length === 0}
                emptyState={
                    <EmptyState
                        icon={Users}
                        title="No students found"
                        description="Admit a new student or adjust your search and class filters."
                    />
                }
                paginationLinks={students.links}
                paginationMeta={students}
            >
                {students.data.map((student) => {
                    const enr = student.current_enrollment;
                    return (
                        <tr key={student.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                            <td className="px-5 py-3.5">
                                <p className="font-semibold text-slate-900 dark:text-white">{student.name}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{student.email}</p>
                            </td>
                            <td className="px-5 py-3.5 font-mono text-xs text-slate-700 dark:text-slate-300">
                                <div>{student.admission_no || '—'}</div>
                                <div className="text-slate-400">{student.registration_number || '—'}</div>
                            </td>
                            <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300">
                                {enr ? (
                                    <span>
                                        {enr.school_class?.name} - {enr.section?.name}
                                        {enr.roll_number ? ` (Roll #${enr.roll_number})` : ''}
                                    </span>
                                ) : (
                                    <span className="text-xs text-slate-400">Not allocated</span>
                                )}
                            </td>
                            <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{student.phone || '—'}</td>
                            <td className="px-5 py-3.5"><StatusBadge status={student.status} /></td>
                            <td className="px-5 py-3.5 text-right">
                                <Link
                                    href={`/admin/students/${student.id}`}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                                >
                                    <Eye className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                                    <span>Manage</span>
                                </Link>
                            </td>
                        </tr>
                    );
                })}
            </DataTable>

            {admitOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-erp-fade-in">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setAdmitOpen(false)} />
                    <div className="relative z-10 w-full max-w-2xl max-h-[90vh] flex flex-col rounded-[20px] bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 animate-erp-fade-up overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">New Student Admission</h3>
                            <button type="button" onClick={() => setAdmitOpen(false)} className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleAdmit} className="p-6 overflow-y-auto space-y-4">
                            <div className="grid sm:grid-cols-2 gap-3.5">
                                <FormField label="Full Name" required error={admitForm.errors.name}>
                                    <input type="text" value={admitForm.data.name} onChange={(e) => admitForm.setData('name', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Portal Email" required error={admitForm.errors.email}>
                                    <input type="email" value={admitForm.data.email} onChange={(e) => admitForm.setData('email', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-3.5">
                                <FormField label="Portal Password" required error={admitForm.errors.password}>
                                    <input type="password" value={admitForm.data.password} onChange={(e) => admitForm.setData('password', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Admission No (auto if blank)" error={admitForm.errors.admission_no}>
                                    <input type="text" value={admitForm.data.admission_no} onChange={(e) => admitForm.setData('admission_no', e.target.value)} placeholder="ADM-2026-0001" className="erp-input" />
                                </FormField>
                                <FormField label="Registration No (auto if blank)" error={admitForm.errors.registration_number}>
                                    <input type="text" value={admitForm.data.registration_number} onChange={(e) => admitForm.setData('registration_number', e.target.value)} placeholder="REG-2026-0001" className="erp-input" />
                                </FormField>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-3.5">
                                <FormField label="Phone" error={admitForm.errors.phone}>
                                    <input type="text" value={admitForm.data.phone} onChange={(e) => admitForm.setData('phone', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Date of Birth" error={admitForm.errors.date_of_birth}>
                                    <input type="date" value={admitForm.data.date_of_birth} onChange={(e) => admitForm.setData('date_of_birth', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Gender" error={admitForm.errors.gender}>
                                    <select value={admitForm.data.gender} onChange={(e) => admitForm.setData('gender', e.target.value)} className="erp-input">
                                        <option value="">Select</option>
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="other">Other</option>
                                    </select>
                                </FormField>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-3.5">
                                <FormField label="Guardian Name">
                                    <input type="text" value={admitForm.data.guardian_name} onChange={(e) => admitForm.setData('guardian_name', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Guardian Phone">
                                    <input type="text" value={admitForm.data.guardian_phone} onChange={(e) => admitForm.setData('guardian_phone', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Relation">
                                    <input type="text" value={admitForm.data.guardian_relation} onChange={(e) => admitForm.setData('guardian_relation', e.target.value)} placeholder="Father / Mother" className="erp-input" />
                                </FormField>
                            </div>

                            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3">
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                    Initial Class &amp; Section Allocation (Optional)
                                </p>
                                <div className="grid sm:grid-cols-4 gap-3">
                                    <FormField label="Academic Year">
                                        <select value={admitForm.data.academic_year_id} onChange={(e) => admitForm.setData('academic_year_id', e.target.value)} className="erp-input">
                                            <option value="">None</option>
                                            {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                                        </select>
                                    </FormField>
                                    <FormField label="Class">
                                        <select value={admitForm.data.school_class_id} onChange={(e) => admitForm.setData({ ...admitForm.data, school_class_id: e.target.value, section_id: '' })} className="erp-input">
                                            <option value="">Select Class</option>
                                            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                        </select>
                                    </FormField>
                                    <FormField label="Section">
                                        <select value={admitForm.data.section_id} onChange={(e) => admitForm.setData('section_id', e.target.value)} className="erp-input">
                                            <option value="">Select Section</option>
                                            {admitSections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                        </select>
                                    </FormField>
                                    <FormField label="Roll No">
                                        <input type="text" value={admitForm.data.roll_number} onChange={(e) => admitForm.setData('roll_number', e.target.value)} className="erp-input" />
                                    </FormField>
                                </div>
                            </div>

                            <div className="pt-2 flex justify-end gap-2.5">
                                <Button variant="secondary" onClick={() => setAdmitOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={admitForm.processing}>
                                    {admitForm.processing ? 'Admitting...' : 'Admit Student'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {promoteOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-erp-fade-in">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setPromoteOpen(false)} />
                    <div className="relative z-10 w-full max-w-lg rounded-[20px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 animate-erp-fade-up">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Promote Students</h3>
                            <button type="button" onClick={() => setPromoteOpen(false)} className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handlePromote} className="mt-5 space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="From Academic Year" error={promoteForm.errors.from_academic_year_id}>
                                    <select value={promoteForm.data.from_academic_year_id} onChange={(e) => promoteForm.setData('from_academic_year_id', e.target.value)} className="erp-input">
                                        <option value="">Select Year</option>
                                        {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                                    </select>
                                </FormField>
                                <FormField label="To Academic Year" error={promoteForm.errors.to_academic_year_id}>
                                    <select value={promoteForm.data.to_academic_year_id} onChange={(e) => promoteForm.setData('to_academic_year_id', e.target.value)} className="erp-input">
                                        <option value="">Select Year</option>
                                        {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                                    </select>
                                </FormField>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Target Class">
                                    <select value={promoteForm.data.to_school_class_id} onChange={(e) => promoteForm.setData({ ...promoteForm.data, to_school_class_id: e.target.value, to_section_id: '' })} className="erp-input">
                                        <option value="">Select Class</option>
                                        {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </FormField>
                                <FormField label="Target Section">
                                    <select value={promoteForm.data.to_section_id} onChange={(e) => promoteForm.setData('to_section_id', e.target.value)} className="erp-input">
                                        <option value="">Select Section</option>
                                        {promoteSections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </FormField>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Select Students</label>
                                <div className="max-h-44 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-800">
                                    {students.data.map((s) => (
                                        <label key={s.id} className="flex items-center gap-2.5 px-3 py-2 text-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                            <input
                                                type="checkbox"
                                                checked={promoteForm.data.student_ids.includes(s.id)}
                                                onChange={() => togglePromoteStudent(s.id)}
                                                className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                                            />
                                            <span className="font-medium text-slate-800 dark:text-slate-200">{s.name}</span>
                                            <span className="text-xs text-slate-400">({s.admission_no})</span>
                                        </label>
                                    ))}
                                </div>
                                {promoteForm.errors.student_ids && <p className="mt-1 text-xs text-rose-600">{promoteForm.errors.student_ids}</p>}
                            </div>

                            <div className="pt-2 flex justify-end gap-2.5">
                                <Button variant="secondary" onClick={() => setPromoteOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={promoteForm.processing}>
                                    {promoteForm.processing ? 'Promoting...' : 'Promote Selected'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
