import { Printer } from 'lucide-react';
import Button from '../../../Components/UI/Button';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function SalarySlip({ payroll, school }) {
    const earnings = (payroll.items || []).filter((i) => i.component_type === 'earning');
    const deductions = (payroll.items || []).filter((i) => i.component_type === 'deduction');

    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-950 p-4 sm:p-8">
            <div className="mx-auto max-w-3xl space-y-4">
                <div className="flex justify-end print:hidden">
                    <Button icon={Printer} onClick={() => window.print()}>Print / Save PDF</Button>
                </div>

                <div className="rounded-[24px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm print:shadow-none space-y-6">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
                        <div>
                            <h1 className="text-xl font-bold text-slate-900 dark:text-white">{school?.name}</h1>
                            {school?.address && <p className="text-xs text-slate-500 mt-1">{school.address}</p>}
                        </div>
                        <div className="text-right">
                            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Official Salary Slip</span>
                            <p className="text-base font-bold text-slate-900 dark:text-white mt-1">
                                {payroll.payroll_month}/{payroll.payroll_year}
                            </p>
                            <div className="mt-1"><StatusBadge status={payroll.status} /></div>
                        </div>
                    </div>

                    <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 p-4 text-xs sm:text-sm">
                        <div><dt className="text-slate-500">Employee Name</dt><dd className="font-bold text-slate-900 dark:text-white">{payroll.staff?.full_name}</dd></div>
                        <div><dt className="text-slate-500">Employee ID</dt><dd className="font-mono font-semibold text-slate-900 dark:text-white">{payroll.staff?.employee_id}</dd></div>
                        <div><dt className="text-slate-500">Department</dt><dd className="font-medium text-slate-900 dark:text-white">{payroll.staff?.department?.name || '—'}</dd></div>
                        <div><dt className="text-slate-500">Designation</dt><dd className="font-medium text-slate-900 dark:text-white">{payroll.staff?.designation?.name || '—'}</dd></div>
                    </dl>

                    <div className="grid sm:grid-cols-2 gap-6">
                        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-sm">
                            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Earnings</h2>
                            <div className="flex justify-between"><span>Basic Salary</span><span className="font-semibold tabular-nums">${Number(payroll.basic_salary).toFixed(2)}</span></div>
                            {earnings.map((e) => (
                                <div key={e.id} className="flex justify-between"><span>{e.component_name}</span><span className="font-semibold tabular-nums">${Number(e.amount).toFixed(2)}</span></div>
                            ))}
                            <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between font-bold">
                                <span>Gross Salary</span>
                                <span className="tabular-nums">${Number(payroll.gross_salary).toFixed(2)}</span>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-sm">
                            <h2 className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">Deductions</h2>
                            {deductions.length === 0 ? (
                                <p className="text-xs text-slate-500">No deductions</p>
                            ) : (
                                deductions.map((d) => (
                                    <div key={d.id} className="flex justify-between"><span>{d.component_name}</span><span className="font-semibold tabular-nums">-${Number(d.amount).toFixed(2)}</span></div>
                                ))
                            )}
                            <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between font-bold text-rose-700 dark:text-rose-400">
                                <span>Total Deductions</span>
                                <span className="tabular-nums">-${Number(payroll.total_deductions).toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 p-5 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">Net Salary Payable</p>
                            <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">${Number(payroll.net_salary).toFixed(2)}</p>
                        </div>
                        {payroll.payment && (
                            <div className="text-right text-xs text-slate-600 dark:text-slate-300">
                                <p>Paid on: <span className="font-semibold">{payroll.payment.payment_date}</span></p>
                                <p className="capitalize">Method: {payroll.payment.payment_method.replace('_', ' ')}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
