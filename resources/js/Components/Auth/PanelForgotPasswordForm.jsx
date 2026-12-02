import { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Loader2, Mail } from 'lucide-react';

export default function PanelForgotPasswordForm({ panel, icon: Icon }) {
    const { flash } = usePage().props;
    const [clientError, setClientError] = useState('');

    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!data.email.trim()) {
            setClientError('Email address is required.');
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
            setClientError('Please enter a valid email address.');
            return;
        }
        setClientError('');
        post(panel.forgotPath);
    };

    const emailError = errors.email || clientError;
    const statusMessage = flash?.status;

    return (
        <>
            <Head title={`${panel.label} - Forgot Password`} />

            <div className={`min-h-screen ${panel.theme.pageBg} relative flex items-center justify-center p-4 sm:p-6 overflow-hidden`}>
                <div className={`pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full blur-3xl ${panel.theme.orbOne}`} />
                <div className={`pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full blur-3xl ${panel.theme.orbTwo}`} />

                <div className={`relative z-10 w-full max-w-md rounded-3xl bg-white p-8 sm:p-10 shadow-2xl border ${panel.theme.cardBorder}`}>
                    <Link
                        href={panel.loginPath}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 transition"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to {panel.label} Login
                    </Link>

                    <div className="mt-6 flex items-center gap-3">
                        <div className={`h-11 w-11 rounded-2xl bg-gradient-to-br ${panel.theme.panelGradient} text-white flex items-center justify-center shadow-md`}>
                            <Icon className="h-5 w-5" />
                        </div>
                        <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                {panel.label}
                            </span>
                            <h1 className="text-xl font-bold text-slate-900">Forgot your password?</h1>
                        </div>
                    </div>

                    <p className="mt-4 text-sm text-slate-600 leading-relaxed">
                        Enter your registered email address and we will send you a secure password reset link.
                    </p>

                    {statusMessage && (
                        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
                            <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-emerald-600" />
                            <span>{statusMessage}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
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
                                        if (clientError) setClientError('');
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

                        <button
                            type="submit"
                            disabled={processing}
                            className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-sm transition focus:outline-none focus:ring-4 disabled:opacity-60 disabled:cursor-not-allowed ${panel.theme.accentBg}`}
                        >
                            {processing ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    <span>Sending reset link...</span>
                                </>
                            ) : (
                                <span>Send Password Reset Link</span>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}

