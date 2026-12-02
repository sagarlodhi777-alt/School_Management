import { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, Lock, Mail, ArrowLeft } from 'lucide-react';

export default function PanelLoginForm({ panel, icon: Icon, layout = 'split' }) {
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
        post(panel.loginPath, {
            onFinish: () => setData('password', ''),
        });
    };

    const emailError = errors.email || clientErrors.email;
    const passwordError = errors.password || clientErrors.password;
    const statusMessage = flash?.status;
    const errorMessage = flash?.error;

    return (
        <>
            <Head title={`${panel.label} Login`} />

            <div className={`min-h-screen ${panel.theme.pageBg} relative flex items-center justify-center p-4 sm:p-6 overflow-hidden`}>
                <div className={`pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full blur-3xl ${panel.theme.orbOne}`} />
                <div className={`pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full blur-3xl ${panel.theme.orbTwo}`} />

                <div className={`relative z-10 w-full ${layout === 'centered' ? 'max-w-md' : 'max-w-5xl grid lg:grid-cols-12'} rounded-3xl overflow-hidden shadow-2xl border ${panel.theme.cardBorder} bg-white`}>
                    {layout !== 'centered' && (
                        <div className={`lg:col-span-5 bg-gradient-to-br ${panel.theme.panelGradient} p-8 sm:p-10 text-white flex flex-col justify-between`}>
                            <div>
                                <Link
                                    href="/"
                                    className="inline-flex items-center gap-2 text-xs font-medium text-white/70 hover:text-white transition"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    All Portals
                                </Link>

                                <div className="mt-8 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium tracking-wide uppercase backdrop-blur-sm bg-white/10 border-white/15">
                                    <Icon className="h-3.5 w-3.5" />
                                    <span>{panel.badge}</span>
                                </div>

                                <h1 className="mt-6 text-3xl font-bold tracking-tight">
                                    {panel.label}
                                </h1>
                                <p className="mt-2 text-sm text-white/75 leading-relaxed">
                                    {panel.subtitle}
                                </p>
                            </div>

                            <div className="mt-10 space-y-3 border-t border-white/10 pt-6">
                                {panel.highlights.map((item) => (
                                    <div key={item} className="flex items-start gap-2.5 text-sm text-white/80">
                                        <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-white/90" />
                                        <span>{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className={`${layout === 'centered' ? 'w-full' : 'lg:col-span-7'} p-8 sm:p-10 lg:p-12 bg-white`}>
                        {layout === 'centered' && (
                            <div className="mb-6">
                                <Link
                                    href="/"
                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 transition"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    All Portals
                                </Link>
                                <div className="mt-4 flex items-center gap-3">
                                    <div className={`h-11 w-11 rounded-2xl bg-gradient-to-br ${panel.theme.panelGradient} text-white flex items-center justify-center shadow-md`}>
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                            {panel.badge}
                                        </span>
                                        <h1 className="text-xl font-bold text-slate-900">{panel.label}</h1>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="mb-7">
                            <h2 className="text-2xl font-bold text-slate-900">Sign in to your account</h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Enter your {panel.label.toLowerCase()} credentials to continue.
                            </p>
                        </div>

                        {statusMessage && (
                            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
                                <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-emerald-600" />
                                <span>{statusMessage}</span>
                            </div>
                        )}

                        {errorMessage && (
                            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
                                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-rose-600" />
                                <span>{errorMessage}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} noValidate className="space-y-5">
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <input
                                        id="email"
                                        type="email"
                                        autoComplete="email"
                                        autoFocus
                                        value={data.email}
                                        onChange={(e) => {
                                            setData('email', e.target.value);
                                            if (clientErrors.email) {
                                                setClientErrors((prev) => ({ ...prev, email: undefined }));
                                            }
                                        }}
                                        placeholder="you@school.edu"
                                        className={`w-full rounded-xl border bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:bg-white focus:ring-4 ${
                                            emailError
                                                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                                                : `border-slate-200 ${panel.theme.ringFocus}`
                                        }`}
                                    />
                                </div>
                                {emailError && (
                                    <p className="mt-1.5 text-xs font-medium text-rose-600">{emailError}</p>
                                )}
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                                        Password
                                    </label>
                                    <Link
                                        href={panel.forgotPath}
                                        className={`text-xs font-semibold transition ${panel.theme.accentLightText}`}
                                    >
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
                                        onChange={(e) => {
                                            setData('password', e.target.value);
                                            if (clientErrors.password) {
                                                setClientErrors((prev) => ({ ...prev, password: undefined }));
                                            }
                                        }}
                                        placeholder="Enter your password"
                                        className={`w-full rounded-xl border bg-slate-50/70 pl-10 pr-11 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:bg-white focus:ring-4 ${
                                            passwordError
                                                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                                                : `border-slate-200 ${panel.theme.ringFocus}`
                                        }`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition p-1"
                                    >
                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                                {passwordError && (
                                    <p className="mt-1.5 text-xs font-medium text-rose-600">{passwordError}</p>
                                )}
                            </div>

                            <div className="flex items-center justify-between">
                                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        checked={data.remember}
                                        onChange={(e) => setData('remember', e.target.checked)}
                                        className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-500"
                                    />
                                    <span className="text-sm text-slate-600">Remember me</span>
                                </label>
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-sm transition focus:outline-none focus:ring-4 disabled:opacity-60 disabled:cursor-not-allowed ${panel.theme.accentBg}`}
                            >
                                {processing ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        <span>Signing in...</span>
                                    </>
                                ) : (
                                    <span>Sign in to {panel.label}</span>
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
}

