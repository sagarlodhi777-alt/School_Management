import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { CheckCircle2, CreditCard, Download, Plus, Printer, Settings2, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function PayrollIndex({ payrolls, staffMembers = [], departments = [], components = [], filters }) {
    const [month, setMonth] = useState(filters?.month || new Date().getMonth() + 1);
    const [year, setYear] = useState(filters?.year || new Date().getFullYear());
    const [genOpen, setGenOpen] = useState(false);
    const [compOpen, setCompOpen] = useState(false);
    const [payTarget, setPayTarget] = useState(null);

    const genForm = useForm({
        payroll_month: month,
        payroll_year: year,
        staff_ids: staffMembers.map((s) => s.id),
    });

    const compForm = useForm({
        name: '',
        code: '',
        type: 'earning',
        calculation_type: 'fixed',
        default_amount: 0,
        is_statutory: false,
        requires_manual_verification: false,
    });

    const payForm = useForm({
        payment_date: new Date().toISOString().slice(0, 10),
        payment_method: 'bank_transfer',
        transaction_reference: '',
        remarks: '',
    });

    const applyFilters = (nextMonth = month, nextYear = year) => {
        router.get('/admin/payroll', { month: nextMonth, year: nextYear }, { preserveState: true, replace: true });
    };

    const toggleStaff = (id) => {
        const exists = genForm.data.staff_ids.includes(id);
        genForm.setData('staff_ids', exists ? genForm.data.staff_ids.filter((x) => x !== id) : [...genForm.data.staff_ids, id]);
    };

    return (
        <AdminLayout
            title="Monthly Payroll"
            subtitle="Generate decimal-safe payroll, approve runs, record salary disbursements, and export slips"
            actions={
                <div className="flex flex-wrap gap-2">
                    <a href={`/admin/payroll/export-csv?month=${month}&year=${year}`} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                        <Download className="h-3.5 w-3.5" />
                        <span>Export CSV</span>
                    </a>
                    <Button variant="secondary" icon={Settings2} onClick={() => setCompOpen(true)}>Salary Components</Button>
                    <Button icon={Plus} onClick={() => setGenOpen(true)}>Generate Payroll</Button>
                </div>
            }
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-3">
                <select value={month} onChange={(e) => { setMonth(Number(e.target.value)); applyFilters(Number(e.target.value), year); }} className="erp-input w-36">
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                        <option key={m} value={m}>Month {m}</option>
                    ))}
                </select>
                <input type="number" value={year} onChange={(e) => { setYear(Number(e.target.value)); applyFilters(month, Number(e.target.value)); }} className="erp-input w-28" />
            </div>

            <DataTable
                columns={[
                    { key: 'staff', label: 'Employee' },
                    { key: 'basic', label: 'Basic' },
                    { key: 'gross', label: 'Gross' },
                    { key: 'deductions', label: 'Deductions' },
                    { key: 'net', label: 'Net Salary' },
                    { key: 'status', label: 'Status' },
                    { key: 'actions', label: 'Actions', className: 'text-right' },
                ]}
                isEmpty={payrolls.data.length === 0}
                emptyState={<EmptyState icon={CreditCard} title="No payroll generated for this period" description="Click Generate Payroll to compute monthly salaries." action={<Button icon={Plus} onClick={() => setGenOpen(true)}>Generate Payroll</Button>} />}
                paginationLinks={payrolls.links}
                paginationMeta={{ from: payrolls.from, to: payrolls.to, total: payrolls.total }}
            >
                {payrolls.data.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3.5">
                            <p className="font-semibold text-slate-900 dark:text-white">{p.staff?.full_name}</p>
                            <p className="text-xs text-slate-500">{p.staff?.employee_id} · {p.staff?.department?.name || '—'}</p>
                        </td>
                        <td className="px-4 py-3.5 tabular-nums text-slate-700 dark:text-slate-300">${Number(p.basic_salary).toFixed(2)}</td>
                        <td className="px-4 py-3.5 tabular-nums text-slate-700 dark:text-slate-300">${Number(p.gross_salary).toFixed(2)}</td>
                        <td className="px-4 py-3.5 tabular-nums text-rose-600 dark:text-rose-400">-${Number(p.total_deductions).toFixed(2)}</td>
                        <td className="px-4 py-3.5 font-bold tabular-nums text-emerald-700 dark:text-emerald-400">${Number(p.net_salary).toFixed(2)}</td>
                        <td className="px-4 py-3.5"><StatusBadge status={p.status} /></td>
                        <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                                {p.status === 'draft' && (
                                    <Button size="sm" icon={CheckCircle2} onClick={() => router.post(`/admin/payroll/${p.id}/approve`)}>Approve</Button>
                                )}
                                {p.status === 'approved' && (
                                    <Button size="sm" variant="emerald" icon={CreditCard} onClick={() => setPayTarget(p)}>Record Pay</Button>
                                )}
                                <Link href={`/admin/payroll/${p.id}/slip`} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold">
                                    <Printer className="h-3.5 w-3.5" />
                                    <span>Slip</span>
                                </Link>
                            </div>
                        </td>
                    </tr>
                ))}
            </DataTable>

            {genOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-lg rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Generate Monthly Payroll</h3>
                            <button type="button" onClick={() => setGenOpen(false)}><X className="h-4 w-4 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); genForm.post('/admin/payroll/generate', { onSuccess: () => setGenOpen(false) }); }} className="mt-4 space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Month" required>
                                    <input type="number" min="1" max="12" value={genForm.data.payroll_month} onChange={(e) => genForm.setData('payroll_month', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Year" required>
                                    <input type="number" min="2020" max="2100" value={genForm.data.payroll_year} onChange={(e) => genForm.setData('payroll_year', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>
                            <FormField label="Select Staff" required error={genForm.errors.staff_ids}>
                                <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-800">
                                    {staffMembers.map((s) => (
                                        <label key={s.id} className="flex items-center gap-2.5 px-3 py-2 text-sm cursor-pointer">
                                            <input type="checkbox" checked={genForm.data.staff_ids.includes(s.id)} onChange={() => toggleStaff(s.id)} />
                                            <span className="font-medium text-slate-800 dark:text-slate-200">{s.full_name}</span>
                                            <span className="text-xs text-slate-400">({s.employee_id})</span>
                                        </label>
                                    ))}
                                </div>
                            </FormField>
                            <div className="flex justify-end gap-2">
                                <Button variant="secondary" onClick={() => setGenOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={genForm.processing}>Generate</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {compOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-lg rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Salary Components</h3>
                            <button type="button" onClick={() => setCompOpen(false)}><X className="h-4 w-4 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); compForm.post('/admin/payroll/components', { onSuccess: () => compForm.reset() }); }} className="grid grid-cols-2 gap-3">
                            <input type="text" placeholder="Name (e.g. HRA)" value={compForm.data.name} onChange={(e) => compForm.setData('name', e.target.value)} className="erp-input" />
                            <input type="text" placeholder="Code (e.g. HRA)" value={compForm.data.code} onChange={(e) => compForm.setData('code', e.target.value)} className="erp-input" />
                            <select value={compForm.data.type} onChange={(e) => compForm.setData('type', e.target.value)} className="erp-input">
                                <option value="earning">Earning</option>
                                <option value="deduction">Deduction</option>
                            </select>
                            <select value={compForm.data.calculation_type} onChange={(e) => compForm.setData('calculation_type', e.target.value)} className="erp-input">
                                <option value="fixed">Fixed Amount</option>
                                <option value="percentage_of_basic">% of Basic</option>
                            </select>
                            <input type="number" step="0.01" placeholder="Default Value" value={compForm.data.default_amount} onChange={(e) => compForm.setData('default_amount', e.target.value)} className="erp-input" />
                            <Button type="submit" loading={compForm.processing}>Add Component</Button>
                        </form>
                        <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                            {components.map((c) => (
                                <div key={c.id} className="py-2 flex justify-between">
                                    <span className="font-medium text-slate-800 dark:text-slate-200">{c.name} ({c.code})</span>
                                    <span className="text-xs text-slate-500 capitalize">{c.type} · {c.default_amount}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {payTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-md rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Record Salary Payment — {payTarget.staff?.full_name}</h3>
                            <button type="button" onClick={() => setPayTarget(null)}><X className="h-4 w-4 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); payForm.post(`/admin/payroll/${payTarget.id}/pay`, { onSuccess: () => setPayTarget(null) }); }} className="mt-4 space-y-4">
                            <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">Net Payable: ${Number(payTarget.net_salary).toFixed(2)}</p>
                            <FormField label="Payment Date" required>
                                <input type="date" value={payForm.data.payment_date} onChange={(e) => payForm.setData('payment_date', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="Payment Method" required>
                                <select value={payForm.data.payment_method} onChange={(e) => payForm.setData('payment_method', e.target.value)} className="erp-input">
                                    <option value="bank_transfer">Bank Transfer</option>
                                    <option value="cash">Cash</option>
                                    <option value="upi">UPI</option>
                                    <option value="cheque">Cheque</option>
                                    <option value="other">Other</option>
                                </select>
                            </FormField>
                            <FormField label="Transaction Reference">
                                <input type="text" value={payForm.data.transaction_reference} onChange={(e) => payForm.setData('transaction_reference', e.target.value)} className="erp-input" />
                            </FormField>
                            <div className="flex justify-end gap-2">
                                <Button variant="secondary" onClick={() => setPayTarget(null)}>Cancel</Button>
                                <Button type="submit" variant="emerald" loading={payForm.processing}>Confirm Payment</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
