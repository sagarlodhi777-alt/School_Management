import { useState } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Loader2, Mail, Send } from 'lucide-react';
import AdminAuthShell from '../../Components/Auth/AdminAuthShell';

export default function AdminForgotPassword() {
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
        post('/admin/forgot-password');
    };

    const emailError = errors.email || clientError;

    return (
        <AdminAuthShell
            headTitle="Admin Forgot Password - DEV DRISHTI MAHAVIDYALAYA"
            heading="Forgot Password"
            subtitle="Enter your registered email to receive a password reset link"
        >
            {flash?.status && (
                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-emerald-600" />
                    <span>{flash.status}</span>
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
                            if (clientError) setClientError('');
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

                <button
                    type="submit"
                    disabled={processing}
                    className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#0875EF] to-[#062B66] hover:from-[#0768d6] hover:to-[#001D4D] px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-900/20 transition focus:outline-none focus:ring-4 focus:ring-[#0875EF]/30 disabled:opacity-60 disabled:cursor-not-allowed"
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

                <div className="text-center pt-1">
                    <Link
                        href="/admin/login"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0875EF] hover:text-[#062B66] transition"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Back to Admin Login</span>
                    </Link>
                </div>
            </form>
        </AdminAuthShell>
    );
}
