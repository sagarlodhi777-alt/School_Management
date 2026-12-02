import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Download, FileText, Trash2, Upload } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import ConfirmModal from '../../../Components/UI/ConfirmModal';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function TeacherShow({ teacher, academicYears, classes, subjects }) {
    const [deleteOpen, setDeleteOpen] = useState(false);

    const profileForm = useForm({
        name: teacher.name || '',
        email: teacher.email || '',
        password: '',
        status: teacher.status || 'active',
        employee_id: teacher.employee_id || '',
        phone: teacher.phone || '',
        department: teacher.department || '',
        qualification: teacher.qualification || '',
        joining_date: teacher.joining_date || '',
        specialization: teacher.specialization || '',
        gender: teacher.gender || '',
        address: teacher.address || '',
    });

    const defaultYearId = academicYears.find((y) => y.is_current)?.id || academicYears[0]?.id || '';

    const subjectForm = useForm({
        academic_year_id: defaultYearId,
        school_class_id: classes[0]?.id || '',
        section_id: classes[0]?.sections?.[0]?.id || '',
        subject_id: subjects[0]?.id || '',
        status: 'active',
    });

    const classTeacherForm = useForm({
        academic_year_id: defaultYearId,
        teacher_id: teacher.id,
        school_class_id: classes[0]?.id || '',
        section_id: classes[0]?.sections?.[0]?.id || '',
        status: 'active',
    });

    const docForm = useForm({
        title: '',
        document_type: 'degree_certificate',
        file: null,
    });

    const subjectSections = classes.find((c) => String(c.id) === String(subjectForm.data.school_class_id))?.sections || [];
    const ctSections = classes.find((c) => String(c.id) === String(classTeacherForm.data.school_class_id))?.sections || [];

    return (
        <AdminLayout
            title={teacher.name}
            subtitle={`Employee ID: ${teacher.employee_id || '—'} · ${teacher.department || 'Faculty'}`}
            actions={
                <div className="flex items-center gap-2">
                    <Link href="/admin/teachers" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back</span>
                    </Link>
                    <button type="button" onClick={() => setDeleteOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100">
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                    </button>
                </div>
            }
        >
            <div className="grid lg:grid-cols-12 gap-6">
                {/* Profile */}
                <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                        <h2 className="text-base font-bold text-slate-900">Teacher Profile</h2>
                        <StatusBadge status={teacher.status} />
                    </div>

                    <form onSubmit={(e) => { e.preventDefault(); profileForm.put(`/admin/teachers/${teacher.id}`, { onSuccess: () => profileForm.setData('password', '') }); }} className="mt-5 space-y-4">
                        <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                                <input type="text" value={profileForm.data.name} onChange={(e) => profileForm.setData('name', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                                <input type="email" value={profileForm.data.email} onChange={(e) => profileForm.setData('email', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Employee ID</label>
                                <input type="text" value={profileForm.data.employee_id} onChange={(e) => profileForm.setData('employee_id', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                                <input type="text" value={profileForm.data.phone} onChange={(e) => profileForm.setData('phone', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                                <select value={profileForm.data.status} onChange={(e) => profileForm.setData('status', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                                <input type="text" value={profileForm.data.department} onChange={(e) => profileForm.setData('department', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Qualification</label>
                                <input type="text" value={profileForm.data.qualification} onChange={(e) => profileForm.setData('qualification', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
                                <input type="password" value={profileForm.data.password} onChange={(e) => profileForm.setData('password', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button type="submit" disabled={profileForm.processing} className="rounded-xl bg-[#0b1736] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900">
                                Save Profile
                            </button>
                        </div>
                    </form>

                    {/* Documents */}
                    <div className="mt-8 pt-6 border-t border-slate-100">
                        <h3 className="text-sm font-bold text-slate-900 mb-3">Teacher Documents</h3>
                        <form onSubmit={(e) => { e.preventDefault(); docForm.post(`/admin/teachers/${teacher.id}/documents`, { forceFormData: true, onSuccess: () => docForm.reset() }); }} className="space-y-3">
                            <div className="grid grid-cols-2 gap-2">
                                <input type="text" placeholder="Document Title" value={docForm.data.title} onChange={(e) => docForm.setData('title', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                <select value={docForm.data.document_type} onChange={(e) => docForm.setData('document_type', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    <option value="degree_certificate">Degree Certificate</option>
                                    <option value="experience_letter">Experience Letter</option>
                                    <option value="id_proof">ID Proof</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            <input type="file" onChange={(e) => docForm.setData('file', e.target.files[0])} className="w-full text-xs text-slate-600" />
                            <button type="submit" disabled={docForm.processing} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white">
                                <Upload className="h-3.5 w-3.5" />
                                <span>Upload Document</span>
                            </button>
                        </form>

                        <div className="mt-4 space-y-2">
                            {teacher.documents?.map((doc) => (
                                <div key={doc.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                                        <span className="truncate font-medium text-slate-800">{doc.title}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <a href={`/admin/teachers/${teacher.id}/documents/${doc.id}/download`} className="p-1 text-blue-600"><Download className="h-3.5 w-3.5" /></a>
                                        <button type="button" onClick={() => router.delete(`/admin/teachers/${teacher.id}/documents/${doc.id}`)} className="p-1 text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Subject & Class Teacher Assignments */}
                <div className="lg:col-span-6 space-y-6">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                        <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">Assign Subject & Class</h2>
                        <form onSubmit={(e) => { e.preventDefault(); subjectForm.post(`/admin/teachers/${teacher.id}/subjects`); }} className="mt-4 space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                                <select value={subjectForm.data.academic_year_id} onChange={(e) => subjectForm.setData('academic_year_id', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                                </select>
                                <select value={subjectForm.data.subject_id} onChange={(e) => subjectForm.setData('subject_id', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    {subjects.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <select value={subjectForm.data.school_class_id} onChange={(e) => subjectForm.setData({ ...subjectForm.data, school_class_id: e.target.value, section_id: '' })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                                <select value={subjectForm.data.section_id} onChange={(e) => subjectForm.setData('section_id', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    <option value="">Select Section</option>
                                    {subjectSections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                            {subjectForm.errors.subject_id && <p className="text-xs text-rose-600">{subjectForm.errors.subject_id}</p>}
                            <button type="submit" disabled={subjectForm.processing} className="w-full rounded-xl bg-[#0b1736] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900">
                                Assign Subject
                            </button>
                        </form>

                        <div className="mt-4 space-y-2">
                            {teacher.subject_assignments?.map((item) => (
                                <div key={item.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                                    <div>
                                        <span className="font-semibold text-slate-900">{item.subject?.name}</span> — {item.school_class?.name} ({item.section?.name}) · {item.academic_year?.name}
                                    </div>
                                    <button type="button" onClick={() => router.delete(`/admin/teachers/${teacher.id}/subjects/${item.id}`)} className="text-rose-600 hover:text-rose-800">
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                        <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">Assign as Class Teacher</h2>
                        <form onSubmit={(e) => { e.preventDefault(); classTeacherForm.post('/admin/teachers/class-teacher'); }} className="mt-4 space-y-3">
                            <select value={classTeacherForm.data.academic_year_id} onChange={(e) => classTeacherForm.setData('academic_year_id', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                            </select>
                            <div className="grid grid-cols-2 gap-3">
                                <select value={classTeacherForm.data.school_class_id} onChange={(e) => classTeacherForm.setData({ ...classTeacherForm.data, school_class_id: e.target.value, section_id: '' })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                                <select value={classTeacherForm.data.section_id} onChange={(e) => classTeacherForm.setData('section_id', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    <option value="">Select Section</option>
                                    {ctSections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                            <button type="submit" disabled={classTeacherForm.processing} className="w-full rounded-xl bg-[#0b1736] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900">
                                Set as Class Teacher
                            </button>
                        </form>

                        <div className="mt-4 space-y-2">
                            {teacher.class_teacher_assignments?.map((item) => (
                                <div key={item.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                                    <div>
                                        <span className="font-semibold text-slate-900">{item.school_class?.name} ({item.section?.name})</span> · {item.academic_year?.name}
                                    </div>
                                    <button type="button" onClick={() => router.delete(`/admin/teachers/class-teacher/${item.id}`)} className="text-rose-600 hover:text-rose-800">
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <ConfirmModal
                open={deleteOpen}
                title="Delete Teacher"
                message={`Are you sure you want to delete "${teacher.name}"?`}
                onConfirm={() => router.delete(`/admin/teachers/${teacher.id}`)}
                onClose={() => setDeleteOpen(false)}
            />
        </AdminLayout>
    );
}

