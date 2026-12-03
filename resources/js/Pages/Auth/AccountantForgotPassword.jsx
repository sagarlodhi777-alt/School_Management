import { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    BarChart3,
    CheckCircle2,
    CreditCard,
    Landmark,
    Loader2,
    Mail,
    Receipt,
    Send,
    ShieldCheck,
} from 'lucide-react';

const PORTAL_HIGHLIGHTS = [
    {
        icon: CreditCard,
        title: 'Fee Collection & Receipts',
        description: 'Process student payments and issue instant digital receipts.',
    },
    {
        icon: Receipt,
        title: 'Expense & Ledger Tracking',
        description: 'Record institutional expenses and reconcile daily accounts.',
    },
    {
        icon: BarChart3,
        title: 'Financial Reports & Audits',
        description: 'Generate collection summaries, dues lists, and audit trails.',
    },
];

export default function AccountantForgotPassword() {
    const { flash } = usePage().props;
    const [clientError, setClientError] = useState('');

    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const emailError = clientError || errors.email;

    const handleSubmit = (e) => {
        e.preventDefault();
        const trimmed = data.email.trim();

        if (!trimmed) {
            setClientError('Email address is required.');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
            setClientError('Please enter a valid email address.');
            return;
        }

        setClientError('');
        post('/accountant/forgot-password');
    };

    return (
        <>
            <Head title="Accountant Forgot Password — SchoolOS" />

            <div className="min-h-screen relative overflow-hidden bg-[#041E1C] flex items-center justify-center p-4 sm:p-6 lg:p-10">
                {/* Soft Blurred Finance Office Background */}
                <div
                    className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-40 blur-[2px] scale-105"
                    style={{ backgroundImage: "url('/images/accountant-finance.jpg')" }}
                />
                <div className="pointer-events-none absolute inset-0 bg-[#041E1C]/55" />

                {/* Ambient background glows */}
                <div className="pointer-events-none absolute -top-32 -left-32 h-[420px] w-[420px] rounded-full bg-[#10B981]/15 blur-[110px]" />
                <div className="pointer-events-none absolute -bottom-32 -right-32 h-[420px] w-[420px] rounded-full bg-[#14B8A6]/15 blur-[110px]" />
                <div
                    className="pointer-events-none absolute inset-0 opacity-30"
                    style={{
                        backgroundImage:
                            'radial-gradient(rgba(20, 184, 166, 0.12) 1px, transparent 1px)',
                        backgroundSize: '26px 26px',
                    }}
                />

                {/* Split Card */}
                <div className="relative z-10 w-full max-w-[1060px] rounded-[24px] border border-[#14B8A6]/25 bg-[#F4F7FB] shadow-[0_28px_70px_-15px_rgba(0,0,0,0.65)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 animate-erp-fade-up">
                    {/* Left Branding Panel */}
                    <div className="hidden lg:flex lg:col-span-6 bg-gradient-to-br from-[#062825] via-[#041E1C] to-[#062825] text-white flex-col justify-between relative overflow-hidden">
                        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#10B981]/10 blur-3xl" />
                        <div className="pointer-events-none absolute -left-16 bottom-10 h-52 w-52 rounded-full bg-[#14B8A6]/10 blur-3xl" />

                        <div className="relative z-10 px-10 pt-9 pb-2">
                            <div className="inline-flex items-center gap-3 rounded-2xl border border-[#14B8A6]/25 bg-white/5 px-3.5 py-2 backdrop-blur-sm">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F766E] to-[#10B981] text-white shadow-md shadow-[#10B981]/25">
                                    <Landmark className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-[#14B8A6]">
                                        SchoolOS
                                    </p>
                                    <p className="text-[11px] text-slate-300">
                                        Finance &amp; Accounts
                                    </p>
                                </div>
                            </div>

                            <h1 className="mt-7 text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white">
                                Accountant{' '}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#14B8A6] to-[#34D399]">
                                    Recovery
                                </span>
                            </h1>
                            <p className="mt-3 text-sm sm:text-[15px] text-slate-300 leading-relaxed max-w-md">
                                Reset your finance portal password securely to regain access to
                                fee collections, ledger entries, and audit reports.
                            </p>
                        </div>

                        {/* Middle Accountant Image with Seamless Mask & Emerald/Teal Color Mix */}
                        <div className="relative z-10 my-1">
                            <div
                                className="relative h-52 w-full overflow-hidden"
                                style={{
                                    maskImage:
                                        'linear-gradient(to bottom, transparent 0%, black 24%, black 76%, transparent 100%)',
                                    WebkitMaskImage:
                                        'linear-gradient(to bottom, transparent 0%, black 24%, black 76%, transparent 100%)',
                                }}
                            >
                                <img
                                    src="/images/accountant-finance.jpg"
                                    alt="SchoolOS Finance & Accounts"
                                    className="h-full w-full object-cover object-top scale-105 opacity-90"
                                />
                                {/* Smooth Emerald/Teal Color Mix Overlay */}
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#041E1C]/75 via-[#0F766E]/25 to-[#062825]/60 mix-blend-multiply" />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041E1C]/80 via-transparent to-[#041E1C]/80" />
                            </div>
                        </div>

                        <div className="relative z-10 px-10 pb-9 space-y-3 border-t border-white/10 pt-5">
                            {PORTAL_HIGHLIGHTS.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.title}
                                        className="flex items-center gap-3 text-sm text-slate-200"
                                    >
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#14B8A6]/30 bg-[#14B8A6]/12 text-[#14B8A6]">
                                            <Icon className="h-4 w-4" />
                                        </span>
                                        <span>{item.title}</span>
                                    </div>
                                );
                            })}

                            <div className="pt-2 flex items-center gap-2.5 text-xs text-slate-300">
                                <ShieldCheck className="h-4 w-4 text-[#34D399] shrink-0" />
                                <span>Protected with encrypted session &amp; audit logging</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Form Panel */}
                    <div className="lg:col-span-6 bg-[#F4F7FB] p-6 sm:p-10 lg:p-11 flex items-center justify-center">
                        <div className="w-full max-w-[420px] rounded-[20px] border border-slate-200/90 bg-white p-7 sm:p-8 shadow-[0_12px_36px_-10px_rgba(15,23,42,0.08)] relative overflow-hidden">
                            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0F766E] via-[#14B8A6] to-[#10B981]" />

                            <div className="flex items-center justify-between gap-2">
                                <Link
                                    href="/"
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#0F766E] transition-colors"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    All Portals
                                </Link>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/10 border border-[#14B8A6]/25 px-3 py-1 text-[11px] font-bold text-[#0F766E]">
                                    <Landmark className="h-3 w-3" />
                                    Accountant Panel
                                </span>
                            </div>

                            <div className="mt-6 text-center">
                                <h2 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
                                    Forgot Password
                                </h2>
                                <p className="mt-1.5 text-sm text-[#64748B]">
                                    Enter your registered email to receive a password reset link.
                                </p>
                            </div>

                            {flash?.status && (
                                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs font-medium text-emerald-800">
                                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                                    <span>{flash.status}</span>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                                <div>
                                    <label
                                        htmlFor="email"
                                        className="block text-xs font-bold uppercase tracking-wider text-[#0F172A] mb-1.5"
                                    >
                                        Email Address
                                    </label>
                                    <div className="relative group">
                                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B] group-focus-within:text-[#0F766E] transition-colors" />
                                        <input
                                            id="email"
                                            type="email"
                                            autoComplete="email"
                                            value={data.email}
                                            onChange={(e) => {
                                                setData('email', e.target.value);
                                                if (clientError) {
                                                    setClientError('');
                                                }
                                            }}
                                            placeholder="accountant@school.edu"
                                            className={`w-full rounded-xl border bg-[#F4F7FB]/70 pl-10 pr-4 py-2.5 text-sm text-[#0F172A] placeholder-[#64748B]/70 outline-none transition-all duration-200 focus:bg-white focus:ring-4 ${
                                                emailError
                                                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                                                    : 'border-slate-200 focus:border-[#0F766E] focus:ring-[#14B8A6]/20'
                                            }`}
                                        />
                                    </div>
                                    {emailError && (
                                        <p className="mt-1.5 text-xs font-medium text-[#E11D48]">
                                            {emailError}
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#10B981] hover:from-[#0D655E] hover:to-[#059669] px-4 py-3 text-sm font-bold text-white shadow-[0_8px_24px_-6px_rgba(16,185,129,0.45)] hover:shadow-[0_12px_28px_-6px_rgba(16,185,129,0.6)] active:scale-[0.99] transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/35 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    {processing ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            <span>Sending reset link...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Send className="h-4 w-4" />
                                            <span>Send Password Reset Link</span>
                                        </>
                                    )}
                                </button>
                            </form>

                            <div className="mt-6 pt-5 border-t border-slate-100 text-center">
                                <Link
                                    href="/accountant/login"
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:text-[#14B8A6] transition-colors"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    Back to Accountant Login
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
