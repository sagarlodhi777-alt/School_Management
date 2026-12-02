import { useState } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Loader2, Mail, Send } from 'lucide-react';
import TeacherAuthShell from '../../Components/Auth/TeacherAuthShell';

export default function TeacherForgotPassword() {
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
        post('/teacher/forgot-password');
    };

    const emailError = errors.email || clientError;

    return (
        <TeacherAuthShell
            headTitle="Teacher Forgot Password - DEV DRISHTI MAHAVIDYALAYA"
            headingLeft="Forgot"
            headingRight="Password"
            subtitle="Enter your registered email to receive a password reset link."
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
                        className="flex items-center gap-2 text-sm font-bold text-[#18332B] mb-2"
                    >
                        <Mail className="h-4 w-4 text-[#008C55]" />
                        <span>Email Address</span>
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
                            placeholder="Enter your email address"
                            className={`w-full rounded-xl border bg-[#F5F9F7] pl-10 pr-4 py-3 text-sm text-[#18332B] placeholder-slate-400 outline-none transition focus:bg-white focus:ring-4 ${
                                emailError
                                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                                    : 'border-slate-200 focus:border-[#008C55] focus:ring-[#008C55]/15'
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
                    className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#00A86B] to-[#004D35] hover:from-[#008C55] hover:to-[#003B2D] px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-900/20 transition focus:outline-none focus:ring-4 focus:ring-[#008C55]/30 disabled:opacity-60 disabled:cursor-not-allowed"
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
                        href="/teacher/login"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#008C55] hover:text-[#003B2D] transition"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Back to Teacher Login</span>
                    </Link>
                </div>
            </form>
        </TeacherAuthShell>
    );
}
