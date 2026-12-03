import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, BookOpen, Download, FileText, GraduationCap, Trash2, Upload, UserCheck } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import { Card, CardHeader } from '../../../Components/UI/Card';
import ConfirmModal from '../../../Components/UI/ConfirmModal';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function TeacherShow({ teacher, academicYears = [], classes = [], subjects = [] }) {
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
            headerBadge={<StatusBadge status={teacher.status} />}
            actions={
                <div className="flex items-center gap-2">
                    <Link
                        href="/admin/teachers"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back</span>
                    </Link>
                    <Button size="sm" variant="danger" icon={Trash2} onClick={() => setDeleteOpen(true)}>
                        Delete
                    </Button>
                </div>
            }
        >
            <div className="grid lg:grid-cols-12 gap-6">
                {/* Profile & Documents */}
                <div className="lg:col-span-6 space-y-6">
                    <Card>
                        <CardHeader icon={UserCheck} title="Teacher Profile" action={<StatusBadge status={teacher.status} />} />
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                profileForm.put(`/admin/teachers/${teacher.id}`, {
                                    onSuccess: () => profileForm.setData('password', ''),
                                });
                            }}
                            className="p-5 sm:p-6 space-y-4"
                        >
                            <div className="grid sm:grid-cols-2 gap-3.5">
                                <FormField label="Full Name" required error={profileForm.errors.name}>
                                    <input type="text" value={profileForm.data.name} onChange={(e) => profileForm.setData('name', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Email" required error={profileForm.errors.email}>
                                    <input type="email" value={profileForm.data.email} onChange={(e) => profileForm.setData('email', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-3.5">
                                <FormField label="Employee ID" error={profileForm.errors.employee_id}>
                                    <input type="text" value={profileForm.data.employee_id} onChange={(e) => profileForm.setData('employee_id', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Phone" error={profileForm.errors.phone}>
                                    <input type="text" value={profileForm.data.phone} onChange={(e) => profileForm.setData('phone', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Status" error={profileForm.errors.status}>
                                    <select value={profileForm.data.status} onChange={(e) => profileForm.setData('status', e.target.value)} className="erp-input">
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </FormField>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-3.5">
                                <FormField label="Department" error={profileForm.errors.department}>
                                    <input type="text" value={profileForm.data.department} onChange={(e) => profileForm.setData('department', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Qualification" error={profileForm.errors.qualification}>
                                    <input type="text" value={profileForm.data.qualification} onChange={(e) => profileForm.setData('qualification', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="New Password" error={profileForm.errors.password}>
                                    <input type="password" value={profileForm.data.password} onChange={(e) => profileForm.setData('password', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>

                            <div className="flex justify-end pt-1">
                                <Button type="submit" loading={profileForm.processing}>Save Profile</Button>
                            </div>
                        </form>
                    </Card>

                    <Card>
                        <CardHeader icon={FileText} title="Teacher Documents" />
                        <div className="p-5 sm:p-6 space-y-4">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    docForm.post(`/admin/teachers/${teacher.id}/documents`, {
                                        forceFormData: true,
                                        onSuccess: () => docForm.reset(),
                                    });
                                }}
                                className="space-y-3"
                            >
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    <input type="text" placeholder="Document Title" value={docForm.data.title} onChange={(e) => docForm.setData('title', e.target.value)} className="erp-input" />
                                    <select value={docForm.data.document_type} onChange={(e) => docForm.setData('document_type', e.target.value)} className="erp-input">
                                        <option value="degree_certificate">Degree Certificate</option>
                                        <option value="experience_letter">Experience Letter</option>
                                        <option value="id_proof">ID Proof</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                <input type="file" onChange={(e) => docForm.setData('file', e.target.files[0])} className="w-full text-xs text-slate-600 dark:text-slate-400" />
                                {(docForm.errors.title || docForm.errors.file) && (
                                    <p className="text-xs text-rose-600">{docForm.errors.title || docForm.errors.file}</p>
                                )}
                                <Button type="submit" size="sm" loading={docForm.processing} icon={Upload}>
                                    Upload Document
                                </Button>
                            </form>

                            <div className="space-y-2">
                                {!teacher.documents || teacher.documents.length === 0 ? (
                                    <EmptyState icon={FileText} title="No documents uploaded yet." />
                                ) : (
                                    teacher.documents.map((doc) => (
                                        <div key={doc.id} className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                                                <span className="truncate font-semibold text-slate-800 dark:text-slate-200">{doc.title}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <a href={`/admin/teachers/${teacher.id}/documents/${doc.id}/download`} className="p-1 text-blue-600 dark:text-blue-400"><Download className="h-3.5 w-3.5" /></a>
                                                <button type="button" onClick={() => router.delete(`/admin/teachers/${teacher.id}/documents/${doc.id}`)} className="p-1 text-rose-600 dark:text-rose-400 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Subject & Class Teacher Assignments */}
                <div className="lg:col-span-6 space-y-6">
                    <Card>
                        <CardHeader icon={BookOpen} title="Assign Subject & Class" />
                        <div className="p-5 sm:p-6 space-y-4">
                            <form onSubmit={(e) => { e.preventDefault(); subjectForm.post(`/admin/teachers/${teacher.id}/subjects`); }} className="space-y-3">
                                <div className="grid grid-cols-2 gap-3">
                                    <select value={subjectForm.data.academic_year_id} onChange={(e) => subjectForm.setData('academic_year_id', e.target.value)} className="erp-input">
                                        {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                                    </select>
                                    <select value={subjectForm.data.subject_id} onChange={(e) => subjectForm.setData('subject_id', e.target.value)} className="erp-input">
                                        {subjects.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <select value={subjectForm.data.school_class_id} onChange={(e) => subjectForm.setData({ ...subjectForm.data, school_class_id: e.target.value, section_id: '' })} className="erp-input">
                                        {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                    <select value={subjectForm.data.section_id} onChange={(e) => subjectForm.setData('section_id', e.target.value)} className="erp-input">
                                        <option value="">Select Section</option>
                                        {subjectSections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </div>
                                {subjectForm.errors.subject_id && <p className="text-xs text-rose-600">{subjectForm.errors.subject_id}</p>}
                                <Button type="submit" className="w-full" loading={subjectForm.processing}>Assign Subject</Button>
                            </form>

                            <div className="space-y-2">
                                {teacher.subject_assignments?.map((item) => (
                                    <div key={item.id} className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5 text-xs">
                                        <div className="text-slate-600 dark:text-slate-300">
                                            <span className="font-semibold text-slate-900 dark:text-white">{item.subject?.name}</span> — {item.school_class?.name} ({item.section?.name}) · {item.academic_year?.name}
                                        </div>
                                        <button type="button" onClick={() => router.delete(`/admin/teachers/${teacher.id}/subjects/${item.id}`)} className="text-rose-600 hover:text-rose-800 cursor-pointer">
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Card>

                    <Card>
                        <CardHeader icon={GraduationCap} title="Assign as Class Teacher" />
                        <div className="p-5 sm:p-6 space-y-4">
                            <form onSubmit={(e) => { e.preventDefault(); classTeacherForm.post('/admin/teachers/class-teacher'); }} className="space-y-3">
                                <select value={classTeacherForm.data.academic_year_id} onChange={(e) => classTeacherForm.setData('academic_year_id', e.target.value)} className="erp-input">
                                    {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                                </select>
                                <div className="grid grid-cols-2 gap-3">
                                    <select value={classTeacherForm.data.school_class_id} onChange={(e) => classTeacherForm.setData({ ...classTeacherForm.data, school_class_id: e.target.value, section_id: '' })} className="erp-input">
                                        {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                    <select value={classTeacherForm.data.section_id} onChange={(e) => classTeacherForm.setData('section_id', e.target.value)} className="erp-input">
                                        <option value="">Select Section</option>
                                        {ctSections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </div>
                                <Button type="submit" className="w-full" loading={classTeacherForm.processing}>Set as Class Teacher</Button>
                            </form>

                            <div className="space-y-2">
                                {teacher.class_teacher_assignments?.map((item) => (
                                    <div key={item.id} className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5 text-xs">
                                        <div className="text-slate-600 dark:text-slate-300">
                                            <span className="font-semibold text-slate-900 dark:text-white">{item.school_class?.name} ({item.section?.name})</span> · {item.academic_year?.name}
                                        </div>
                                        <button type="button" onClick={() => router.delete(`/admin/teachers/class-teacher/${item.id}`)} className="text-rose-600 hover:text-rose-800 cursor-pointer">
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            <ConfirmModal
                open={deleteOpen}
                title="Delete Teacher"
                message={`Are you sure you want to delete "${teacher.name}"?`}
                onConfirm={() => router.delete(`/admin/teachers/${teacher.id}`)}
                onCancel={() => setDeleteOpen(false)}
            />
        </AdminLayout>
    );
}
