import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';

export default function PanelResetPasswordForm({ panel, icon: Icon, token, initialEmail }) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [clientErrors, setClientErrors] = useState({});

    const { data, setData, post, processing, errors } = useForm({
        token: token || '',
        email: initialEmail || '',
        password: '',
        password_confirmation: '',
    });

    const validateClient = () => {
        const nextErrors = {};
        if (!data.email.trim()) {
            nextErrors.email = 'Email address is required.';
        }
        if (!data.password || data.password.length < 8) {
            nextErrors.password = 'Password must be at least 8 characters.';
        }
        if (data.password !== data.password_confirmation) {
            nextErrors.password_confirmation = 'Password confirmation does not match.';
        }
        setClientErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validateClient()) return;

        post(panel.resetPath, {
            onFinish: () => {
                setData('password', '');
                setData('password_confirmation', '');
            },
        });
    };

    const emailError = errors.email || clientErrors.email;
    const passwordError = errors.password || clientErrors.password;
    const confirmError = errors.password_confirmation || clientErrors.password_confirmation;

    return (
        <>
            <Head title={`${panel.label} - Reset Password`} />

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
                            <h1 className="text-xl font-bold text-slate-900">Set a new password</h1>
                        </div>
                    </div>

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
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className={`w-full rounded-xl border bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm text-slate-900 outline-none transition focus:bg-white focus:ring-4 ${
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
                            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1.5">
                                New Password
                            </label>
                            <div className="relative">
                                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="new-password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="Minimum 8 characters"
                                    className={`w-full rounded-xl border bg-slate-50/70 pl-10 pr-11 py-2.5 text-sm text-slate-900 outline-none transition focus:bg-white focus:ring-4 ${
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

                        <div>
                            <label htmlFor="password_confirmation" className="block text-sm font-medium text-slate-700 mb-1.5">
                                Confirm Password
                            </label>
                            <div className="relative">
                                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input
                                    id="password_confirmation"
                                    type={showConfirm ? 'text' : 'password'}
                                    autoComplete="new-password"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    placeholder="Re-enter your new password"
                                    className={`w-full rounded-xl border bg-slate-50/70 pl-10 pr-11 py-2.5 text-sm text-slate-900 outline-none transition focus:bg-white focus:ring-4 ${
                                        confirmError
                                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                                            : `border-slate-200 ${panel.theme.ringFocus}`
                                    }`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirm((prev) => !prev)}
                                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition p-1"
                                >
                                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                            {confirmError && (
                                <p className="mt-1.5 text-xs font-medium text-rose-600">{confirmError}</p>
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
                                    <span>Updating password...</span>
                                </>
                            ) : (
                                <span>Reset Password</span>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}

