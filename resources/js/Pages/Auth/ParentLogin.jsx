import { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    Award,
    CalendarCheck2,
    CheckCircle2,
    CreditCard,
    Eye,
    EyeOff,
    Loader2,
    Lock,
    Mail,
    Sparkles,
    Users,
} from 'lucide-react';
import GoldenAmbientCanvas from '../../Components/Auth/GoldenAmbientCanvas';

const PORTAL_HIGHLIGHTS = [
    { icon: CalendarCheck2, text: 'Real-time attendance & leave tracking' },
    { icon: Award, text: 'Published exam results & report cards' },
    { icon: CreditCard, text: 'Fee ledger, dues & official receipts' },
];

export default function ParentLogin({ status }) {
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

    const submit = (e) => {
        e.preventDefault();
        if (!validateClient()) return;
        post('/parent/login', {
            onFinish: () => setData('password', ''),
        });
    };

    const emailError = clientErrors.email || errors.email;
    const passwordError = clientErrors.password || errors.password;

    return (
        <>
            <Head title="Parent Portal Login" />
            <div className="relative min-h-screen overflow-hidden bg-[#070B19] text-white flex items-center justify-center p-4 sm:p-6">
                <GoldenAmbientCanvas />

                <div className="relative z-10 w-full max-w-5xl rounded-[28px] border border-amber-400/20 bg-slate-950/75 backdrop-blur-xl shadow-2xl overflow-hidden grid lg:grid-cols-12">
                    {/* Left Brand Column */}
                    <div className="lg:col-span-5 bg-gradient-to-br from-[#0B1120] via-[#111827] to-[#1E293B] p-8 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-amber-400/15">
                        <div>
                            <Link
                                href="/"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300/80 hover:text-amber-300 transition-colors"
                            >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                <span>All Portals</span>
                            </Link>

                            <div className="mt-8 flex items-center gap-3">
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

                            <h1 className="mt-8 text-2xl sm:text-3xl font-bold leading-tight text-white">
                                Stay connected with your child&apos;s academic journey.
                            </h1>
                            <p className="mt-3 text-sm text-slate-300/80 leading-relaxed">
                                Access attendance, published report cards, homework updates, fee receipts, and teacher communications in one secure workspace.
                            </p>
                        </div>

                        <div className="mt-8 space-y-3">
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

                    {/* Right Login Form */}
                    <div className="lg:col-span-7 bg-white text-slate-900 p-8 sm:p-10 flex flex-col justify-center">
                        <div className="max-w-md w-full mx-auto">
                            <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                                Guardian Access
                            </span>
                            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
                                Sign in to Parent Portal
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Enter your registered parent account credentials.
                            </p>

                            {(status || flash?.status) && (
                                <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                                    <span>{status || flash?.status}</span>
                                </div>
                            )}

                            {flash?.error && (
                                <div className="mt-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
                                    <AlertCircle className="h-4 w-4 shrink-0" />
                                    <span>{flash.error}</span>
                                </div>
                            )}

                            <form onSubmit={submit} className="mt-6 space-y-4">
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
                                            onChange={(e) => setData('email', e.target.value)}
                                            placeholder="parent@school.edu"
                                            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20"
                                        />
                                    </div>
                                    {emailError && <p className="mt-1 text-xs font-medium text-rose-600">{emailError}</p>}
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label htmlFor="password" className="block text-xs font-semibold text-slate-700">
                                            Password
                                        </label>
                                        <Link href="/parent/forgot-password" className="text-xs font-semibold text-amber-700 hover:text-amber-600">
                                            Forgot password?
                                        </Link>
                                    </div>
                                    <div className="relative">
                                        <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            autoComplete="current-password"
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                            placeholder="Enter your password"
                                            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-10 py-2.5 text-sm text-slate-900 outline-none focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((v) => !v)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                        >
                                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </button>
                                    </div>
                                    {passwordError && <p className="mt-1 text-xs font-medium text-rose-600">{passwordError}</p>}
                                </div>

                                <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.remember}
                                        onChange={(e) => setData('remember', e.target.checked)}
                                        className="h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                                    />
                                    <span>Keep me signed in on this device</span>
                                </label>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1120] to-[#1E293B] px-5 py-3 text-sm font-semibold text-amber-300 shadow-lg shadow-slate-900/20 hover:from-[#111827] hover:to-[#334155] disabled:opacity-60 transition-all"
                                >
                                    {processing && <Loader2 className="h-4 w-4 animate-spin" />}
                                    <span>Sign In to Parent Portal</span>
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
