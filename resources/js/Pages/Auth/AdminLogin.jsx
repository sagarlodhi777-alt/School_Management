import { useState } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, Lock, LogIn, Mail } from 'lucide-react';
import AdminAuthShell from '../../Components/Auth/AdminAuthShell';

export default function AdminLogin() {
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
        post('/admin/login', {
            onFinish: () => setData('password', ''),
        });
    };

    const emailError = errors.email || clientErrors.email;
    const passwordError = errors.password || clientErrors.password;

    return (
        <AdminAuthShell
            headTitle="Admin Panel Login - DEV DRISHTI MAHAVIDYALAYA"
            heading="Admin Panel"
            subtitle="Sign in to your account to continue"
        >
            {flash?.status && (
                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-emerald-600" />
                    <span>{flash.status}</span>
                </div>
            )}

            {flash?.error && (
                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-rose-600" />
                    <span>{flash.error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
                <div>
                    <label
                        htmlFor="email"
                        className="flex items-center gap-2 text-sm font-bold text-[#001D4D] mb-2"
                    >
                        <Mail className="h-4 w-4 text-[#062B66]" />
                        <span>Email Address</span>
                    </label>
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
                        placeholder="Enter your email address"
                        className={`w-full rounded-xl border bg-[#F5F8FD] px-4 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:bg-white focus:ring-4 ${
                            emailError
                                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                                : 'border-slate-200 focus:border-[#0875EF] focus:ring-[#0875EF]/15'
                        }`}
                    />
                    {emailError && (
                        <p className="mt-1.5 text-xs font-medium text-rose-600">{emailError}</p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="password"
                        className="flex items-center gap-2 text-sm font-bold text-[#001D4D] mb-2"
                    >
                        <Lock className="h-4 w-4 text-[#062B66]" />
                        <span>Password</span>
                    </label>
                    <div className="relative">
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
                            className={`w-full rounded-xl border bg-[#F5F8FD] px-4 pr-11 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:bg-white focus:ring-4 ${
                                passwordError
                                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                                    : 'border-slate-200 focus:border-[#0875EF] focus:ring-[#0875EF]/15'
                            }`}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#062B66] transition p-1"
                        >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                    </div>
                    {passwordError && (
                        <p className="mt-1.5 text-xs font-medium text-rose-600">{passwordError}</p>
                    )}
                </div>

                <div className="flex items-center justify-between pt-0.5">
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                        <input
                            type="checkbox"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 text-[#0875EF] focus:ring-[#0875EF]"
                        />
                        <span className="text-sm text-slate-600">Remember me</span>
                    </label>

                    <Link
                        href="/admin/forgot-password"
                        className="text-sm font-semibold text-[#0875EF] hover:text-[#062B66] transition"
                    >
                        Forgot Password?
                    </Link>
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#0875EF] to-[#062B66] hover:from-[#0768d6] hover:to-[#001D4D] px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-900/20 transition focus:outline-none focus:ring-4 focus:ring-[#0875EF]/30 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    {processing ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Signing in...</span>
                        </>
                    ) : (
                        <>
                            <LogIn className="h-4 w-4" />
                            <span>Login to Admin Panel</span>
                        </>
                    )}
                </button>
            </form>
        </AdminAuthShell>
    );
}
