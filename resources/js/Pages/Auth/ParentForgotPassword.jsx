import { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Award,
    CalendarCheck2,
    CheckCircle2,
    CreditCard,
    Loader2,
    Mail,
    Send,
    Sparkles,
    Users,
} from 'lucide-react';
import GoldenAmbientCanvas from '../../Components/Auth/GoldenAmbientCanvas';

const PORTAL_HIGHLIGHTS = [
    { icon: CalendarCheck2, text: 'Real-time attendance & leave tracking' },
    { icon: Award, text: 'Published exam results & report cards' },
    { icon: CreditCard, text: 'Fee ledger, dues & official receipts' },
];

export default function ParentForgotPassword({ status }) {
    const { flash } = usePage().props;
    const [clientError, setClientError] = useState('');

    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const emailError = clientError || errors.email;
    const statusMessage = status || flash?.status;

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
        post('/parent/forgot-password');
    };

    return (
        <>
            <Head title="Parent Portal - Forgot Password" />

            <div className="relative min-h-screen overflow-hidden bg-[#070B19] text-white flex items-center justify-center p-4 sm:p-6">
                {/* Soft Blurred Guardian Background */}
                <div
                    className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-40 blur-[2px] scale-105"
                    style={{ backgroundImage: "url('/images/parent-guardian.jpg')" }}
                />
                <div className="pointer-events-none absolute inset-0 bg-[#070B19]/60" />

                <GoldenAmbientCanvas />

                <div className="relative z-10 w-full max-w-5xl rounded-[28px] border border-amber-400/20 bg-slate-950/75 backdrop-blur-xl shadow-2xl overflow-hidden grid lg:grid-cols-12">
                    {/* Left Brand Column */}
                    <div className="lg:col-span-5 bg-gradient-to-br from-[#0B1120] via-[#111827] to-[#1E293B] flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-amber-400/15 overflow-hidden">
                        <div className="px-8 pt-8 sm:px-10 sm:pt-9 pb-2">
                            <Link
                                href="/"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300/80 hover:text-amber-300 transition-colors"
                            >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                <span>All Portals</span>
                            </Link>

                            <div className="mt-6 flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 shadow-lg shadow-amber-500/25">
                                    <Users className="h-6 w-6" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-xl font-bold tracking-tight text-white">SchoolOS</span>
                                        <Sparkles className="h-4 w-4 text-amber-400" />
                                    </div>
                                    <p className="text-xs font-medium text-amber-300/80">Parent &amp; Guardian Portal</p>
                                </div>
                            </div>

                            <h1 className="mt-6 text-2xl sm:text-[26px] font-bold leading-tight text-white">
                                Recover your Parent Portal access.
                            </h1>
                            <p className="mt-2.5 text-xs sm:text-sm text-slate-300/80 leading-relaxed">
                                Enter your registered guardian email address and we will send you a secure password reset link.
                            </p>
                        </div>

                        {/* Middle Guardian Image with Seamless Mask & Midnight Navy/Gold Color Mix */}
                        <div className="relative z-10 my-1">
                            <div
                                className="relative h-48 w-full overflow-hidden"
                                style={{
                                    maskImage:
                                        'linear-gradient(to bottom, transparent 0%, black 24%, black 76%, transparent 100%)',
                                    WebkitMaskImage:
                                        'linear-gradient(to bottom, transparent 0%, black 24%, black 76%, transparent 100%)',
                                }}
                            >
                                <img
                                    src="/images/parent-guardian.jpg"
                                    alt="SchoolOS Parent & Guardian Portal"
                                    className="h-full w-full object-cover object-top scale-105 opacity-90"
                                />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0B1120]/75 via-amber-500/15 to-[#1E293B]/60 mix-blend-multiply" />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B1120]/80 via-transparent to-[#0B1120]/80" />
                            </div>
                        </div>

                        <div className="px-8 pb-8 sm:px-10 sm:pb-9 space-y-2.5">
                            {PORTAL_HIGHLIGHTS.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div key={item.text} className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-xs text-slate-200">
                                        <Icon className="h-4 w-4 shrink-0 text-amber-400" />
                                        <span>{item.text}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right Forgot Password Form */}
                    <div className="lg:col-span-7 bg-[#F8F7F2] text-slate-900 p-6 sm:p-10 flex flex-col justify-center">
                        <div className="relative max-w-md w-full mx-auto rounded-[20px] border border-stone-200/90 bg-white p-6 sm:p-8 shadow-[0_12px_36px_-10px_rgba(15,23,42,0.1)] overflow-hidden">
                            <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600" />
                            <div className="text-center pt-1">
                                <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                                    Guardian Access
                                </span>
                                <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
                                    Forgot Password?
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Enter your registered email address to receive a password reset link.
                                </p>
                            </div>

                            {statusMessage && (
                                <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                                    <span>{statusMessage}</span>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                                <div>
                                    <label htmlFor="email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                                        Email Address
                                    </label>
                                    <div className="relative">
                                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <input
                                            id="email"
                                            type="email"
                                            autoComplete="email"
                                            value={data.email}
                                            onChange={(e) => {
                                                setData('email', e.target.value);
                                                if (clientError) setClientError('');
                                            }}
                                            placeholder="parent@school.edu"
                                            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20"
                                        />
                                    </div>
                                    {emailError && <p className="mt-1 text-xs font-medium text-rose-600">{emailError}</p>}
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/25 hover:from-amber-400 hover:to-amber-500 transition disabled:opacity-60 cursor-pointer"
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
                                    href="/parent/login"
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-800 transition-colors"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    Back to Parent Login
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
