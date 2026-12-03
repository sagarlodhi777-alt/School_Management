import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Download, FileText, GraduationCap, Trash2, Upload, User, UserX } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import { Card, CardHeader } from '../../../Components/UI/Card';
import ConfirmModal from '../../../Components/UI/ConfirmModal';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function StudentShow({ student, academicYears = [], classes = [] }) {
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [transferOpen, setTransferOpen] = useState(false);

    const profileForm = useForm({
        name: student.name || '',
        email: student.email || '',
        password: '',
        status: student.status || 'active',
        admission_no: student.admission_no || '',
        registration_number: student.registration_number || '',
        phone: student.phone || '',
        date_of_birth: student.date_of_birth || '',
        gender: student.gender || '',
        admission_date: student.admission_date || '',
        blood_group: student.blood_group || '',
        address: student.address || '',
        guardian_name: student.guardian_name || '',
        guardian_phone: student.guardian_phone || '',
        guardian_relation: student.guardian_relation || '',
    });

    const defaultYearId = academicYears.find((y) => y.is_current)?.id || academicYears[0]?.id || '';
    const allocateForm = useForm({
        academic_year_id: defaultYearId,
        school_class_id: classes[0]?.id || '',
        section_id: classes[0]?.sections?.[0]?.id || '',
        roll_number: '',
    });

    const transferForm = useForm({
        academic_year_id: defaultYearId,
        transfer_date: new Date().toISOString().slice(0, 10),
        transfer_reason: '',
        transfer_certificate_no: '',
    });

    const docForm = useForm({
        title: '',
        document_type: 'birth_certificate',
        file: null,
    });

    const allocateSections = classes.find((c) => String(c.id) === String(allocateForm.data.school_class_id))?.sections || [];

    return (
        <AdminLayout
            title={student.name}
            subtitle={`Admission: ${student.admission_no || '—'} · Reg: ${student.registration_number || '—'}`}
            headerBadge={<StatusBadge status={student.status} />}
            actions={
                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        href="/admin/students"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back</span>
                    </Link>
                    <Button size="sm" variant="secondary" icon={UserX} onClick={() => setTransferOpen(true)}>
                        Transfer
                    </Button>
                    <Button size="sm" variant="danger" icon={Trash2} onClick={() => setDeleteOpen(true)}>
                        Delete
                    </Button>
                </div>
            }
        >
            <div className="grid lg:grid-cols-12 gap-6">
                {/* Profile Form */}
                <Card className="lg:col-span-7">
                    <CardHeader icon={User} title="Student Profile" action={<StatusBadge status={student.status} />} />
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            profileForm.put(`/admin/students/${student.id}`, {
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
                            <FormField label="Admission No">
                                <input type="text" value={profileForm.data.admission_no} onChange={(e) => profileForm.setData('admission_no', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="Registration No">
                                <input type="text" value={profileForm.data.registration_number} onChange={(e) => profileForm.setData('registration_number', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="Status">
                                <select value={profileForm.data.status} onChange={(e) => profileForm.setData('status', e.target.value)} className="erp-input">
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                    <option value="transferred">Transferred</option>
                                </select>
                            </FormField>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-3.5">
                            <FormField label="Phone">
                                <input type="text" value={profileForm.data.phone} onChange={(e) => profileForm.setData('phone', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="Date of Birth">
                                <input type="date" value={profileForm.data.date_of_birth} onChange={(e) => profileForm.setData('date_of_birth', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="New Password (optional)">
                                <input type="password" value={profileForm.data.password} onChange={(e) => profileForm.setData('password', e.target.value)} className="erp-input" />
                            </FormField>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-3.5">
                            <FormField label="Guardian Name">
                                <input type="text" value={profileForm.data.guardian_name} onChange={(e) => profileForm.setData('guardian_name', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="Guardian Phone">
                                <input type="text" value={profileForm.data.guardian_phone} onChange={(e) => profileForm.setData('guardian_phone', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="Relation">
                                <input type="text" value={profileForm.data.guardian_relation} onChange={(e) => profileForm.setData('guardian_relation', e.target.value)} className="erp-input" />
                            </FormField>
                        </div>

                        <FormField label="Address">
                            <textarea rows={2} value={profileForm.data.address} onChange={(e) => profileForm.setData('address', e.target.value)} className="erp-input" />
                        </FormField>

                        <div className="flex justify-end">
                            <Button type="submit" loading={profileForm.processing}>
                                {profileForm.processing ? 'Saving...' : 'Save Profile'}
                            </Button>
                        </div>
                    </form>
                </Card>

                {/* Allocation & Documents */}
                <div className="lg:col-span-5 space-y-6">
                    <Card>
                        <CardHeader icon={GraduationCap} title="Class & Section Allocation" />
                        <div className="p-5 sm:p-6 space-y-4">
                            <form onSubmit={(e) => { e.preventDefault(); allocateForm.post(`/admin/students/${student.id}/allocate`); }} className="space-y-3">
                                <FormField label="Academic Year">
                                    <select value={allocateForm.data.academic_year_id} onChange={(e) => allocateForm.setData('academic_year_id', e.target.value)} className="erp-input">
                                        {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                                    </select>
                                </FormField>
                                <div className="grid grid-cols-2 gap-3">
                                    <FormField label="Class">
                                        <select value={allocateForm.data.school_class_id} onChange={(e) => allocateForm.setData({ ...allocateForm.data, school_class_id: e.target.value, section_id: '' })} className="erp-input">
                                            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                        </select>
                                    </FormField>
                                    <FormField label="Section">
                                        <select value={allocateForm.data.section_id} onChange={(e) => allocateForm.setData('section_id', e.target.value)} className="erp-input">
                                            <option value="">Select</option>
                                            {allocateSections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                        </select>
                                    </FormField>
                                </div>
                                <FormField label="Roll Number">
                                    <input type="text" value={allocateForm.data.roll_number} onChange={(e) => allocateForm.setData('roll_number', e.target.value)} className="erp-input" />
                                </FormField>
                                <Button type="submit" className="w-full" loading={allocateForm.processing}>Save Allocation</Button>
                            </form>

                            {student.enrollments?.length > 0 && (
                                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Enrollment History</p>
                                    {student.enrollments.map((enr) => (
                                        <div key={enr.id} className="flex items-center justify-between text-xs bg-slate-50 dark:bg-slate-800/60 rounded-xl px-3.5 py-2.5">
                                            <div className="text-slate-600 dark:text-slate-300">
                                                <span className="font-semibold text-slate-800 dark:text-white">{enr.academic_year?.name}</span> · {enr.school_class?.name} ({enr.section?.name})
                                            </div>
                                            <StatusBadge status={enr.status} />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </Card>

                    <Card>
                        <CardHeader icon={FileText} title="Student Documents" />
                        <div className="p-5 sm:p-6 space-y-4">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    docForm.post(`/admin/students/${student.id}/documents`, {
                                        forceFormData: true,
                                        onSuccess: () => docForm.reset(),
                                    });
                                }}
                                className="space-y-3"
                            >
                                <input type="text" placeholder="Document Title" value={docForm.data.title} onChange={(e) => docForm.setData('title', e.target.value)} className="erp-input" />
                                <select value={docForm.data.document_type} onChange={(e) => docForm.setData('document_type', e.target.value)} className="erp-input">
                                    <option value="birth_certificate">Birth Certificate</option>
                                    <option value="transfer_certificate">Transfer Certificate</option>
                                    <option value="id_proof">ID Proof</option>
                                    <option value="other">Other</option>
                                </select>
                                <input type="file" onChange={(e) => docForm.setData('file', e.target.files[0])} className="w-full text-xs text-slate-600 dark:text-slate-400" />
                                {docForm.errors.file && <p className="text-xs text-rose-600">{docForm.errors.file}</p>}
                                <Button type="submit" className="w-full" loading={docForm.processing} icon={Upload}>
                                    Upload Document
                                </Button>
                            </form>

                            <div className="space-y-2">
                                {!student.documents || student.documents.length === 0 ? (
                                    <EmptyState icon={FileText} title="No documents uploaded yet." />
                                ) : (
                                    student.documents.map((doc) => (
                                        <div key={doc.id} className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                                                <span className="truncate font-semibold text-slate-800 dark:text-slate-200">{doc.title}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 shrink-0">
                                                <a href={`/admin/students/${student.id}/documents/${doc.id}/download`} className="p-1 text-blue-600 dark:text-blue-400">
                                                    <Download className="h-3.5 w-3.5" />
                                                </a>
                                                <button type="button" onClick={() => router.delete(`/admin/students/${student.id}/documents/${doc.id}`)} className="p-1 text-rose-600 dark:text-rose-400 cursor-pointer">
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            {transferOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-erp-fade-in">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setTransferOpen(false)} />
                    <div className="relative z-10 w-full max-w-md rounded-[20px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 animate-erp-fade-up">
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">Record Student Transfer</h3>
                        <form onSubmit={(e) => { e.preventDefault(); transferForm.post(`/admin/students/${student.id}/transfer`, { onSuccess: () => setTransferOpen(false) }); }} className="mt-4 space-y-3.5">
                            <FormField label="Transfer Date">
                                <input type="date" value={transferForm.data.transfer_date} onChange={(e) => transferForm.setData('transfer_date', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="TC Number">
                                <input type="text" value={transferForm.data.transfer_certificate_no} onChange={(e) => transferForm.setData('transfer_certificate_no', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="Reason" error={transferForm.errors.transfer_reason}>
                                <input type="text" value={transferForm.data.transfer_reason} onChange={(e) => transferForm.setData('transfer_reason', e.target.value)} className="erp-input" />
                            </FormField>
                            <div className="pt-2 flex justify-end gap-2">
                                <Button variant="secondary" onClick={() => setTransferOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={transferForm.processing}>Confirm Transfer</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={deleteOpen}
                title="Delete Student"
                message={`Are you sure you want to delete "${student.name}"?`}
                onConfirm={() => router.delete(`/admin/students/${student.id}`)}
                onCancel={() => setDeleteOpen(false)}
            />
        </AdminLayout>
    );
}
