import { Link } from '@inertiajs/react';
import { ArrowLeft, Printer } from 'lucide-react';
import StudentLayout from '../../Layouts/StudentLayout';

export default function StudentReceipt({ payment }) {
    return (
        <StudentLayout
            title={`Receipt ${payment.receipt_number}`}
            subtitle="Official Fee Payment Receipt"
            actions={
                <div className="flex items-center gap-2">
                    <Link href="/student/fees" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700">
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back</span>
                    </Link>
                    <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-xl bg-[#064e3b] px-3.5 py-2 text-xs font-semibold text-white">
                        <Printer className="h-3.5 w-3.5" />
                        <span>Print</span>
                    </button>
                </div>
            }
        >
            <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
                <div className="flex items-start justify-between border-b border-slate-200 pb-6">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">SchoolOS Fee Receipt</h2>
                        <p className="text-xs text-slate-500 mt-1">Receipt No: <span className="font-mono font-semibold text-slate-800">{payment.receipt_number}</span></p>
                    </div>
                    <div className="text-right text-xs text-slate-600">
                        <p>Date: <span className="font-semibold text-slate-900">{payment.payment_date}</span></p>
                        <p className="capitalize mt-1">Method: <span className="font-semibold text-slate-900">{payment.payment_method.replace('_', ' ')}</span></p>
                    </div>
                </div>
                <div className="py-6 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-slate-900">{payment.student_fee?.title}</p>
                        <p className="text-xs text-slate-500">{payment.student_fee?.fee_category?.name} · {payment.student_fee?.academic_year?.name}</p>
                    </div>
                    <p className="text-2xl font-bold text-emerald-700">${Number(payment.amount).toFixed(2)}</p>
                </div>
            </div>
        </StudentLayout>
    );
}

