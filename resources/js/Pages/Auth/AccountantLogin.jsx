import { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    BarChart3,
    CheckCircle2,
    CreditCard,
    Eye,
    EyeOff,
    Landmark,
    Loader2,
    Lock,
    Mail,
    Receipt,
    ShieldCheck,
} from 'lucide-react';

const PORTAL_HIGHLIGHTS = [
    {
        icon: CreditCard,
        text: 'Tuition & fee invoicing workflows',
    },
    {
        icon: Receipt,
        text: 'Expense tracking & audit-ready ledgers',
    },
    {
        icon: BarChart3,
        text: 'Financial reports & collection summaries',
    },
];

export default function AccountantLogin() {
    const { flash } = usePage().props;
    const [showPassword, setShowPassword] = useState(false);
    const [clientErrors, setClientErrors] = useState({});

    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const validateClient = () => {
        const nextErrors = {};
        if (!data.email.trim()) {
            nextErrors.email = 'Email address is required.';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
            nextErrors.email = 'Please enter a valid email address.';
        }
        if (!data.password) {
            nextErrors.password = 'Password is required.';
        }
        setClientErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validateClient()) {
            return;
        }
        post('/accountant/login', {
            onFinish: () => setData('password', ''),
        });
    };

    const emailError = errors.email || clientErrors.email;
    const passwordError = errors.password || clientErrors.password;
    const statusMessage = flash?.status;
    const errorMessage = flash?.error;

    return (
        <>
            <Head title="Accountant Panel Login - SchoolOS" />

            <div className="relative min-h-screen w-full bg-[#041E1C] flex items-center justify-center p-4 sm:p-6 lg:p-10 overflow-hidden">
                {/* Soft Blurred Finance Office Background */}
                <div
                    className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-40 blur-[2px] scale-105"
                    style={{ backgroundImage: "url('/images/accountant-finance.jpg')" }}
                />
                <div className="pointer-events-none absolute inset-0 bg-[#041E1C]/55" />

                {/* Ambient Deep Emerald Forest & Teal Light Effects */}
                <div className="pointer-events-none absolute -top-36 -left-32 h-[420px] w-[420px] rounded-full bg-[#10B981]/15 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-36 -right-32 h-[420px] w-[420px] rounded-full bg-[#14B8A6]/15 blur-3xl" />
                <div
                    className="pointer-events-none absolute inset-0 opacity-[0.04]"
                    style={{
                        backgroundImage: 'radial-gradient(#14B8A6 1px, transparent 1px)',
                        backgroundSize: '28px 28px',
                    }}
                />

                {/* Main Split-Screen Container */}
                <div className="relative z-10 w-full max-w-[1060px] rounded-[24px] border border-[#14B8A6]/25 bg-[#F4F7FB] shadow-[0_28px_70px_-15px_rgba(0,0,0,0.65)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 animate-erp-fade-up">
                    {/* Left Section — Financial Console Branding */}
                    <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-between bg-gradient-to-br from-[#062825] via-[#041E1C] to-[#062825] text-white overflow-hidden">
                        <div className="pointer-events-none absolute -right-16 top-16 h-64 w-64 rounded-full bg-[#10B981]/18 blur-3xl" />
                        <div className="pointer-events-none absolute -left-16 bottom-10 h-56 w-56 rounded-full bg-[#14B8A6]/12 blur-3xl" />

                        {/* Top Branding */}
                        <div className="relative z-10 px-10 pt-9 pb-2">
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#14B8A6] via-[#10B981] to-[#0F766E] p-[1px] shadow-[0_0_24px_-4px_rgba(20,184,166,0.55)]">
                                        <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#062825]/90">
                                            <Landmark className="h-5 w-5 text-[#14B8A6]" />
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-base font-bold tracking-tight text-white">
                                            SchoolOS
                                        </p>
                                        <p className="text-[11px] font-medium text-teal-300/85">
                                            Finance &amp; Accounts
                                        </p>
                                    </div>
                                </div>

                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#14B8A6]/35 bg-[#14B8A6]/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-teal-200">
                                    <ShieldCheck className="h-3 w-3 text-[#14B8A6]" />
                                    Accountant Panel
                                </span>
                            </div>

                            <div className="mt-8">
                                <div className="mb-3.5 h-1 w-14 rounded-full bg-gradient-to-r from-[#14B8A6] to-[#10B981]" />
                                <h1 className="text-3xl xl:text-[34px] font-bold tracking-tight leading-tight text-white">
                                    Precision School{' '}
                                    <span className="text-[#14B8A6]">Financial Control</span>
                                </h1>
                                <p className="mt-3 text-sm text-slate-300 leading-relaxed max-w-md">
                                    Manage student fee collections, official receipts, institutional
                                    expenses, and financial reporting in one unified ledger.
                                </p>
                            </div>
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

                        {/* Bottom Highlights */}
                        <div className="relative z-10 px-10 pb-9 space-y-3 border-t border-white/10 pt-5">
                            {PORTAL_HIGHLIGHTS.map((item) => {
                                const HighlightIcon = item.icon;
                                return (
                                    <div
                                        key={item.text}
                                        className="flex items-center gap-3 text-sm text-slate-200"
                                    >
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#14B8A6]/30 bg-[#14B8A6]/12 text-[#14B8A6]">
                                            <HighlightIcon className="h-4 w-4" />
                                        </span>
                                        <span>{item.text}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right Section — Login Card */}
                    <div className="lg:col-span-6 flex flex-col justify-center p-6 sm:p-10 lg:p-12 bg-[#F4F7FB]">
                        <div className="relative rounded-[20px] border border-slate-200/90 bg-white p-6 sm:p-8 shadow-[0_8px_30px_-8px_rgba(15,23,42,0.08)] overflow-hidden">
                            {/* Teal/Emerald Top Accent Bar */}
                            <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#0F766E] via-[#14B8A6] to-[#10B981]" />

                            {/* Top Navigation & Badge */}
                            <div className="flex items-center justify-between gap-3 pt-1">
                                <Link
                                    href="/"
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#0F172A] transition-colors"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    <span>All Portals</span>
                                </Link>

                                <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200/80 bg-teal-50/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F766E]">
                                    <Landmark className="h-3.5 w-3.5 text-[#14B8A6]" />
                                    <span>Accountant Panel</span>
                                </span>
                            </div>

                            {/* Mobile Branding Header */}
                            <div className="mt-5 flex lg:hidden items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F766E] to-[#10B981] text-white shadow-sm">
                                    <Landmark className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-[#0F172A]">SchoolOS</p>
                                    <p className="text-xs text-[#64748B]">Finance &amp; Accounts</p>
                                </div>
                            </div>

                            {/* Welcome Heading */}
                            <div className="mt-6 mb-6 text-center">
                                <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">
                                    Sign in to your account
                                </h2>
                                <p className="mt-1 text-sm text-[#64748B]">
                                    Enter your accountant panel credentials to continue.
                                </p>
                            </div>

                            {/* Flash Messages */}
                            {statusMessage && (
                                <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
                                    <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[#10B981]" />
                                    <span>{statusMessage}</span>
                                </div>
                            )}

                            {errorMessage && (
                                <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
                                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-[#E11D48]" />
                                    <span>{errorMessage}</span>
                                </div>
                            )}

                            {/* Login Form */}
                            <form onSubmit={handleSubmit} noValidate className="space-y-5">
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
                                            autoFocus
                                            value={data.email}
                                            onChange={(e) => {
                                                setData('email', e.target.value);
                                                if (clientErrors.email) {
                                                    setClientErrors((prev) => ({
                                                        ...prev,
                                                        email: undefined,
                                                    }));
                                                }
                                            }}
                                            placeholder="you@school.edu"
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

                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label
                                            htmlFor="password"
                                            className="block text-xs font-bold uppercase tracking-wider text-[#0F172A]"
                                        >
                                            Password
                                        </label>
                                        <Link
                                            href="/accountant/forgot-password"
                                            className="text-xs font-semibold text-[#0F766E] hover:text-[#14B8A6] transition-colors"
                                        >
                                            Forgot password?
                                        </Link>
                                    </div>
                                    <div className="relative group">
                                        <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B] group-focus-within:text-[#0F766E] transition-colors" />
                                        <input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            autoComplete="current-password"
                                            value={data.password}
                                            onChange={(e) => {
                                                setData('password', e.target.value);
                                                if (clientErrors.password) {
                                                    setClientErrors((prev) => ({
                                                        ...prev,
                                                        password: undefined,
                                                    }));
                                                }
                                            }}
                                            placeholder="Enter your password"
                                            className={`w-full rounded-xl border bg-[#F4F7FB]/70 pl-10 pr-11 py-2.5 text-sm text-[#0F172A] placeholder-[#64748B]/70 outline-none transition-all duration-200 focus:bg-white focus:ring-4 ${
                                                passwordError
                                                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                                                    : 'border-slate-200 focus:border-[#0F766E] focus:ring-[#14B8A6]/20'
                                            }`}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((prev) => !prev)}
                                            aria-label={
                                                showPassword ? 'Hide password' : 'Show password'
                                            }
                                            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-4 w-4" />
                                            ) : (
                                                <Eye className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                    {passwordError && (
                                        <p className="mt-1.5 text-xs font-medium text-[#E11D48]">
                                            {passwordError}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center justify-between">
                                    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            checked={data.remember}
                                            onChange={(e) =>
                                                setData('remember', e.target.checked)
                                            }
                                            className="h-4 w-4 rounded border-slate-300 accent-[#0F766E] focus:ring-[#14B8A6]/30 cursor-pointer"
                                        />
                                        <span className="text-sm text-[#64748B]">
                                            Remember me
                                        </span>
                                    </label>
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#10B981] hover:from-[#0D655E] hover:to-[#059669] px-4 py-3 text-sm font-bold text-white shadow-[0_8px_24px_-6px_rgba(16,185,129,0.45)] hover:shadow-[0_12px_28px_-6px_rgba(16,185,129,0.6)] active:scale-[0.99] transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#14B8A6]/35 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    {processing ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            <span>Signing in...</span>
                                        </>
                                    ) : (
                                        <span>Sign in to Accountant Panel</span>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
