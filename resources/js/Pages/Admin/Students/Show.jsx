import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Download, FileText, Trash2, Upload, UserX } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import ConfirmModal from '../../../Components/UI/ConfirmModal';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function StudentShow({ student, academicYears, classes }) {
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

    const handleProfileSave = (e) => {
        e.preventDefault();
        profileForm.put(`/admin/students/${student.id}`, {
            onSuccess: () => profileForm.setData('password', ''),
        });
    };

    const handleAllocate = (e) => {
        e.preventDefault();
        allocateForm.post(`/admin/students/${student.id}/allocate`);
    };

    const handleTransfer = (e) => {
        e.preventDefault();
        transferForm.post(`/admin/students/${student.id}/transfer`, {
            onSuccess: () => setTransferOpen(false),
        });
    };

    const handleUpload = (e) => {
        e.preventDefault();
        docForm.post(`/admin/students/${student.id}/documents`, {
            forceFormData: true,
            onSuccess: () => docForm.reset(),
        });
    };

    return (
        <AdminLayout
            title={student.name}
            subtitle={`Admission: ${student.admission_no || '—'} · Reg: ${student.registration_number || '—'}`}
            actions={
                <div className="flex items-center gap-2">
                    <Link
                        href="/admin/students"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back</span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setTransferOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                    >
                        <UserX className="h-3.5 w-3.5" />
                        <span>Transfer</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setDeleteOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                    </button>
                </div>
            }
        >
            <div className="grid lg:grid-cols-12 gap-6">
                {/* Profile Form */}
                <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                        <h2 className="text-base font-bold text-slate-900">Student Profile</h2>
                        <StatusBadge status={student.status} />
                    </div>

                    <form onSubmit={handleProfileSave} className="mt-5 space-y-4">
                        <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                                <input type="text" value={profileForm.data.name} onChange={(e) => profileForm.setData('name', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                {profileForm.errors.name && <p className="mt-1 text-xs text-rose-600">{profileForm.errors.name}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                                <input type="email" value={profileForm.data.email} onChange={(e) => profileForm.setData('email', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                {profileForm.errors.email && <p className="mt-1 text-xs text-rose-600">{profileForm.errors.email}</p>}
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Admission No</label>
                                <input type="text" value={profileForm.data.admission_no} onChange={(e) => profileForm.setData('admission_no', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Registration No</label>
                                <input type="text" value={profileForm.data.registration_number} onChange={(e) => profileForm.setData('registration_number', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                                <select value={profileForm.data.status} onChange={(e) => profileForm.setData('status', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                    <option value="transferred">Transferred</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                                <input type="text" value={profileForm.data.phone} onChange={(e) => profileForm.setData('phone', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth</label>
                                <input type="date" value={profileForm.data.date_of_birth} onChange={(e) => profileForm.setData('date_of_birth', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">New Password (optional)</label>
                                <input type="password" value={profileForm.data.password} onChange={(e) => profileForm.setData('password', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Guardian Name</label>
                                <input type="text" value={profileForm.data.guardian_name} onChange={(e) => profileForm.setData('guardian_name', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Guardian Phone</label>
                                <input type="text" value={profileForm.data.guardian_phone} onChange={(e) => profileForm.setData('guardian_phone', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Relation</label>
                                <input type="text" value={profileForm.data.guardian_relation} onChange={(e) => profileForm.setData('guardian_relation', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
                            <textarea rows={2} value={profileForm.data.address} onChange={(e) => profileForm.setData('address', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                        </div>

                        <div className="flex justify-end">
                            <button type="submit" disabled={profileForm.processing} className="rounded-xl bg-[#0b1736] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900 disabled:opacity-60">
                                {profileForm.processing ? 'Saving...' : 'Save Profile'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Allocation & Documents */}
                <div className="lg:col-span-5 space-y-6">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                        <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">Class & Section Allocation</h2>
                        <form onSubmit={handleAllocate} className="mt-4 space-y-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Year</label>
                                <select value={allocateForm.data.academic_year_id} onChange={(e) => allocateForm.setData('academic_year_id', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Class</label>
                                    <select value={allocateForm.data.school_class_id} onChange={(e) => allocateForm.setData({ ...allocateForm.data, school_class_id: e.target.value, section_id: '' })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                        {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Section</label>
                                    <select value={allocateForm.data.section_id} onChange={(e) => allocateForm.setData('section_id', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                        <option value="">Select</option>
                                        {allocateSections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Roll Number</label>
                                <input type="text" value={allocateForm.data.roll_number} onChange={(e) => allocateForm.setData('roll_number', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <button type="submit" disabled={allocateForm.processing} className="w-full rounded-xl bg-[#0b1736] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900">
                                Save Allocation
                            </button>
                        </form>

                        {student.enrollments?.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Enrollment History</p>
                                {student.enrollments.map((enr) => (
                                    <div key={enr.id} className="flex items-center justify-between text-xs bg-slate-50 rounded-lg px-3 py-2">
                                        <div>
                                            <span className="font-semibold text-slate-800">{enr.academic_year?.name}</span> · {enr.school_class?.name} ({enr.section?.name})
                                        </div>
                                        <StatusBadge status={enr.status} />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                        <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">Student Documents</h2>
                        <form onSubmit={handleUpload} className="mt-4 space-y-3">
                            <input type="text" placeholder="Document Title" value={docForm.data.title} onChange={(e) => docForm.setData('title', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            <select value={docForm.data.document_type} onChange={(e) => docForm.setData('document_type', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                <option value="birth_certificate">Birth Certificate</option>
                                <option value="transfer_certificate">Transfer Certificate</option>
                                <option value="id_proof">ID Proof</option>
                                <option value="other">Other</option>
                            </select>
                            <input type="file" onChange={(e) => docForm.setData('file', e.target.files[0])} className="w-full text-xs text-slate-600" />
                            {docForm.errors.file && <p className="text-xs text-rose-600">{docForm.errors.file}</p>}
                            <button type="submit" disabled={docForm.processing} className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800">
                                <Upload className="h-3.5 w-3.5" />
                                <span>Upload Document</span>
                            </button>
                        </form>

                        <div className="mt-4 space-y-2">
                            {student.documents?.map((doc) => (
                                <div key={doc.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                                        <span className="truncate font-medium text-slate-800">{doc.title}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <a href={`/admin/students/${student.id}/documents/${doc.id}/download`} className="p-1 text-blue-600 hover:text-blue-800">
                                            <Download className="h-3.5 w-3.5" />
                                        </a>
                                        <button type="button" onClick={() => router.delete(`/admin/students/${student.id}/documents/${doc.id}`)} className="p-1 text-rose-600 hover:text-rose-800">
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {transferOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setTransferOpen(false)} />
                    <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <h3 className="text-base font-bold text-slate-900">Record Student Transfer</h3>
                        <form onSubmit={handleTransfer} className="mt-4 space-y-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Transfer Date</label>
                                <input type="date" value={transferForm.data.transfer_date} onChange={(e) => transferForm.setData('transfer_date', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">TC Number</label>
                                <input type="text" value={transferForm.data.transfer_certificate_no} onChange={(e) => transferForm.setData('transfer_certificate_no', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Reason</label>
                                <input type="text" value={transferForm.data.transfer_reason} onChange={(e) => transferForm.setData('transfer_reason', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                {transferForm.errors.transfer_reason && <p className="mt-1 text-xs text-rose-600">{transferForm.errors.transfer_reason}</p>}
                            </div>
                            <div className="pt-2 flex justify-end gap-2">
                                <button type="button" onClick={() => setTransferOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
                                <button type="submit" disabled={transferForm.processing} className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-500">Confirm Transfer</button>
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
                onClose={() => setDeleteOpen(false)}
            />
        </AdminLayout>
    );
}

