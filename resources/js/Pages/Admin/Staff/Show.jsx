import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Download, FileText, Printer, Trash2, Upload } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import Card, { CardHeader } from '../../../Components/UI/Card';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function StaffShow({ staff, salaryComponents = [] }) {
    const [tab, setTab] = useState('overview');

    const initialItems = salaryComponents.map((comp) => {
        const existing = staff.salary_structure?.items?.find((i) => i.salary_component_id === comp.id);
        return {
            salary_component_id: comp.id,
            name: comp.name,
            type: comp.type,
            calculation_type: comp.calculation_type,
            amount: existing ? existing.amount : comp.default_amount,
        };
    });

    const salaryForm = useForm({
        basic_salary: staff.salary_structure?.basic_salary ?? staff.basic_salary ?? 0,
        effective_from: staff.salary_structure?.effective_from || new Date().toISOString().slice(0, 10),
        items: initialItems,
    });

    const docForm = useForm({
        document_type: 'identity_proof',
        title: '',
        file: null,
    });

    const updateCompAmount = (compId, val) => {
        salaryForm.setData(
            'items',
            salaryForm.data.items.map((i) => (i.salary_component_id === compId ? { ...i, amount: val } : i))
        );
    };

    const tabs = [
        { key: 'overview', label: 'Overview' },
        { key: 'attendance', label: 'Attendance' },
        { key: 'leaves', label: 'Leave History' },
        { key: 'salary', label: 'Salary Structure' },
        { key: 'payroll', label: 'Payroll History' },
        { key: 'documents', label: 'Documents' },
        { key: 'activity', label: 'Activity' },
    ];

    return (
        <AdminLayout
            title={staff.full_name}
            subtitle={`${staff.employee_id} · ${staff.department?.name || 'No Department'} · ${staff.designation?.name || 'No Designation'}`}
            actions={
                <Link href="/admin/staff" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back to Directory</span>
                </Link>
            }
        >
            <div className="flex flex-wrap gap-2">
                {tabs.map((t) => (
                    <button
                        key={t.key}
                        type="button"
                        onClick={() => setTab(t.key)}
                        className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                            tab === t.key
                                ? 'bg-blue-600 text-white shadow-sm'
                                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {tab === 'overview' && (
                <Card padding="p-6">
                    <CardHeader title="Profile & Employment Details" subtitle={staff.staff_category.replace('_', ' ')} action={<StatusBadge status={staff.status} />} />
                    <dl className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                        <div><dt className="text-xs text-slate-500">Email</dt><dd className="font-medium text-slate-900 dark:text-white">{staff.email}</dd></div>
                        <div><dt className="text-xs text-slate-500">Mobile</dt><dd className="font-medium text-slate-900 dark:text-white">{staff.mobile_number}</dd></div>
                        <div><dt className="text-xs text-slate-500">Joining Date</dt><dd className="font-medium text-slate-900 dark:text-white">{staff.joining_date}</dd></div>
                        <div><dt className="text-xs text-slate-500">Employment Type</dt><dd className="capitalize font-medium text-slate-900 dark:text-white">{staff.employment_type.replace('_', ' ')}</dd></div>
                        <div><dt className="text-xs text-slate-500">Basic Salary</dt><dd className="font-bold text-slate-900 dark:text-white">${Number(staff.basic_salary).toFixed(2)}</dd></div>
                        <div><dt className="text-xs text-slate-500">Qualification</dt><dd className="font-medium text-slate-900 dark:text-white">{staff.qualification || '—'}</dd></div>
                    </dl>
                </Card>
            )}

            {tab === 'attendance' && (
                <Card>
                    <CardHeader title="Recent Attendance (Last 30 Days)" />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {staff.attendances?.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 text-center">No attendance records yet.</p>
                        ) : (
                            staff.attendances.map((a) => (
                                <div key={a.id} className="px-5 py-3 flex items-center justify-between text-sm">
                                    <span className="font-mono text-xs text-slate-700 dark:text-slate-300">{a.attendance_date}</span>
                                    <StatusBadge status={a.status} />
                                </div>
                            ))
                        )}
                    </div>
                </Card>
            )}

            {tab === 'leaves' && (
                <Card>
                    <CardHeader title="Leave History" />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {staff.leave_applications?.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 text-center">No leave applications yet.</p>
                        ) : (
                            staff.leave_applications.map((l) => (
                                <div key={l.id} className="px-5 py-3 flex items-center justify-between text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">{l.leave_type?.name} ({l.total_days}d)</p>
                                        <p className="text-xs text-slate-500">{l.start_date} to {l.end_date}</p>
                                    </div>
                                    <StatusBadge status={l.status} />
                                </div>
                            ))
                        )}
                    </div>
                </Card>
            )}

            {tab === 'salary' && (
                <Card padding="p-6">
                    <CardHeader title="Configure Salary Structure" subtitle="Basic salary and configured earnings/deductions" />
                    <form onSubmit={(e) => { e.preventDefault(); salaryForm.post(`/admin/payroll/structures/${staff.id}`); }} className="mt-5 space-y-4">
                        <div className="grid sm:grid-cols-2 gap-4">
                            <FormField label="Basic Salary" required>
                                <input type="number" step="0.01" value={salaryForm.data.basic_salary} onChange={(e) => salaryForm.setData('basic_salary', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="Effective From">
                                <input type="date" value={salaryForm.data.effective_from} onChange={(e) => salaryForm.setData('effective_from', e.target.value)} className="erp-input" />
                            </FormField>
                        </div>

                        {salaryForm.data.items.length > 0 && (
                            <div className="grid sm:grid-cols-2 gap-3 pt-2">
                                {salaryForm.data.items.map((item) => (
                                    <FormField key={item.salary_component_id} label={`${item.name} (${item.type} · ${item.calculation_type.replace('_', ' ')})`}>
                                        <input type="number" step="0.01" value={item.amount} onChange={(e) => updateCompAmount(item.salary_component_id, e.target.value)} className="erp-input" />
                                    </FormField>
                                ))}
                            </div>
                        )}

                        <div className="flex justify-end">
                            <Button type="submit" loading={salaryForm.processing}>Save Salary Structure</Button>
                        </div>
                    </form>
                </Card>
            )}

            {tab === 'payroll' && (
                <Card>
                    <CardHeader title="Payroll History" />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {staff.payroll_records?.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 text-center">No payroll records generated yet.</p>
                        ) : (
                            staff.payroll_records.map((p) => (
                                <div key={p.id} className="px-5 py-3.5 flex items-center justify-between text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">{p.payroll_month}/{p.payroll_year}</p>
                                        <p className="text-xs text-slate-500">Gross: ${Number(p.gross_salary).toFixed(2)} · Net: ${Number(p.net_salary).toFixed(2)}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <StatusBadge status={p.status} />
                                        <Link href={`/admin/payroll/${p.id}/slip`} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold">
                                            <Printer className="h-3.5 w-3.5" />
                                            <span>Slip</span>
                                        </Link>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </Card>
            )}

            {tab === 'documents' && (
                <Card padding="p-6 space-y-5">
                    <CardHeader title="Staff Documents" subtitle="Securely stored private employee documents" />
                    <form onSubmit={(e) => { e.preventDefault(); docForm.post(`/admin/staff/${staff.id}/documents`, { forceFormData: true, onSuccess: () => docForm.reset() }); }} className="grid sm:grid-cols-4 gap-3 items-end">
                        <FormField label="Type">
                            <select value={docForm.data.document_type} onChange={(e) => docForm.setData('document_type', e.target.value)} className="erp-input">
                                <option value="identity_proof">Identity Proof</option>
                                <option value="qualification">Qualification</option>
                                <option value="experience">Experience</option>
                                <option value="appointment_letter">Appointment Letter</option>
                                <option value="agreement">Agreement</option>
                                <option value="other">Other</option>
                            </select>
                        </FormField>
                        <FormField label="Title" required>
                            <input type="text" value={docForm.data.title} onChange={(e) => docForm.setData('title', e.target.value)} className="erp-input" />
                        </FormField>
                        <FormField label="File" required>
                            <input type="file" onChange={(e) => docForm.setData('file', e.target.files[0])} className="w-full text-xs" />
                        </FormField>
                        <Button type="submit" icon={Upload} loading={docForm.processing}>Upload</Button>
                    </form>

                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {staff.documents?.map((doc) => (
                            <div key={doc.id} className="py-3 flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                    <FileText className="h-4 w-4 text-blue-600" />
                                    <span className="font-semibold text-slate-900 dark:text-white">{doc.title}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <a href={`/admin/staff/documents/${doc.id}/download`} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold">
                                        <Download className="h-3.5 w-3.5" />
                                        <span>Download</span>
                                    </a>
                                    <button type="button" onClick={() => router.delete(`/admin/staff/documents/${doc.id}`)} className="text-rose-600 p-1">
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            )}

            {tab === 'activity' && (
                <Card>
                    <CardHeader title="Activity History" />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {staff.activity_logs?.map((log) => (
                            <div key={log.id} className="px-5 py-3 text-sm">
                                <p className="font-semibold text-slate-900 dark:text-white capitalize">{log.action.replace('_', ' ')}</p>
                                <p className="text-xs text-slate-500">{log.description}</p>
                            </div>
                        ))}
                    </div>
                </Card>
            )}
        </AdminLayout>
    );
}
