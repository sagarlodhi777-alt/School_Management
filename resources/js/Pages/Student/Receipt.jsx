import { Link } from '@inertiajs/react';
import { ArrowLeft, GraduationCap, Printer } from 'lucide-react';
import StudentLayout from '../../Layouts/StudentLayout';

export default function StudentReceipt({ payment }) {
    return (
        <StudentLayout
            title={`Receipt ${payment.receipt_number}`}
            subtitle="Official Fee Payment Receipt"
            actions={
                <div className="flex items-center gap-2 print:hidden">
                    <Link
                        href="/student/fees"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-[#1F2937] dark:text-white hover:bg-stone-50 dark:bg-slate-800/60 transition-colors"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back</span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-[#111827] dark:text-white shadow-sm shadow-amber-500/20 hover:brightness-95 transition-all cursor-pointer"
                        style={{ background: 'linear-gradient(135deg, #D4AF37 0%, #F5C451 100%)' }}
                    >
                        <Printer className="h-3.5 w-3.5" />
                        <span>Print</span>
                    </button>
                </div>
            }
        >
            <div className="mx-auto max-w-2xl rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_12px_32px_-8px_rgba(31,41,55,0.08)] overflow-hidden print:shadow-none print:border-stone-300 animate-erp-fade-up">
                {/* Golden Top Accent Bar */}
                <div
                    className="h-2 w-full"
                    style={{ background: 'linear-gradient(135deg, #D4AF37 0%, #F5C451 100%)' }}
                />

                <div className="p-6 sm:p-8">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-stone-200 dark:border-slate-800/80 pb-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#111827] text-[#F5C451]">
                                <GraduationCap className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="text-lg sm:text-xl font-bold text-[#1F2937] dark:text-white">
                                    SchoolOS Fee Receipt
                                </h2>
                                <p className="text-xs text-[#6B7280] dark:text-slate-400 mt-0.5">
                                    Receipt No:{' '}
                                    <span className="font-mono font-bold text-[#1F2937] dark:text-white">
                                        {payment.receipt_number}
                                    </span>
                                </p>
                            </div>
                        </div>

                        <div className="sm:text-right text-xs text-[#6B7280] dark:text-slate-400 space-y-1">
                            <p>
                                Date:{' '}
                                <span className="font-semibold text-[#1F2937] dark:text-white">
                                    {payment.payment_date}
                                </span>
                            </p>
                            <p className="capitalize">
                                Method:{' '}
                                <span className="font-semibold text-[#1F2937] dark:text-white">
                                    {payment.payment_method?.replace('_', ' ')}
                                </span>
                            </p>
                        </div>
                    </div>

                    <div className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <p className="text-base font-bold text-[#1F2937] dark:text-white">
                                {payment.student_fee?.title}
                            </p>
                            <p className="text-xs text-[#6B7280] dark:text-slate-400 mt-1">
                                {payment.student_fee?.fee_category?.name} ·{' '}
                                {payment.student_fee?.academic_year?.name}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-5 py-3 text-right">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                                Amount Paid
                            </p>
                            <p className="text-2xl font-bold text-emerald-700 tabular-nums">
                                ${Number(payment.amount).toFixed(2)}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </StudentLayout>
    );
}
