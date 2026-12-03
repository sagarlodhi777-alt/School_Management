import { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    Award,
    BookOpen,
    Calendar,
    CheckCircle2,
    Eye,
    EyeOff,
    GraduationCap,
    Loader2,
    Lock,
    Mail,
    Sparkles,
} from 'lucide-react';
import GoldenAmbientCanvas from '../../Components/Auth/GoldenAmbientCanvas';

const PORTAL_HIGHLIGHTS = [
    {
        icon: Calendar,
        text: 'Personal timetable & coursework updates',
    },
    {
        icon: Award,
        text: 'Exam results & attendance tracking',
    },
    {
        icon: BookOpen,
        text: 'Campus notices & fee status',
    },
];

export default function StudentLogin() {
    const { flash } = usePage().props;
    const [showPassword, setShowPassword] = useState(false);
    const [clientErrors, setClientErrors] = useState({});
    const [videoFailed, setVideoFailed] = useState(false);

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
        post('/student/login', {
            onFinish: () => setData('password', ''),
        });
    };

    const emailError = errors.email || clientErrors.email;
    const passwordError = errors.password || clientErrors.password;
    const statusMessage = flash?.status;
    const errorMessage = flash?.error;

    return (
        <>
            <Head title="Student Portal Login - SchoolOS" />

            <div className="relative min-h-screen w-full bg-[#0B1120] flex items-center justify-center p-4 sm:p-6 lg:p-10 overflow-hidden">
                {/* Soft Blurred Student Campus Background */}
                <div
                    className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-40 blur-[2px] scale-105"
                    style={{ backgroundImage: "url('/images/student-campus.jpg')" }}
                />
                <div className="pointer-events-none absolute inset-0 bg-[#0B1120]/55" />

                {/* Cinematic Golden Canvas Fallback + Optional Local MP4 Video */}
                <GoldenAmbientCanvas />
                {!videoFailed && (
                    <video
                        autoPlay
                        loop
                        muted
                        playsInline
                        aria-hidden="true"
                        onError={() => setVideoFailed(true)}
                        className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-45"
                    >
                        <source src="/videos/student-bg.mp4" type="video/mp4" />
                    </video>
                )}

                {/* Ambient Midnight Navy & Golden Light Effects */}
                <div className="pointer-events-none absolute -top-36 -left-32 h-[420px] w-[420px] rounded-full bg-[#D4AF37]/15 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-36 -right-32 h-[420px] w-[420px] rounded-full bg-[#F5C451]/10 blur-3xl" />
                <div
                    className="pointer-events-none absolute inset-0 opacity-[0.04]"
                    style={{
                        backgroundImage:
                            'radial-gradient(#F5C451 1px, transparent 1px)',
                        backgroundSize: '28px 28px',
                    }}
                />

                {/* Main Split-Screen Container */}
                <div className="relative z-10 w-full max-w-[1060px] rounded-[24px] border border-[#D4AF37]/25 bg-[#F8F7F2] shadow-[0_28px_70px_-15px_rgba(0,0,0,0.65)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 animate-erp-fade-up">
                    {/* Left Section — Educational Branding & Student Visual */}
                    <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-between bg-gradient-to-br from-[#0B1120] via-[#111827] to-[#0B1120] text-white overflow-hidden">
                        <div className="pointer-events-none absolute -right-16 top-16 h-64 w-64 rounded-full bg-[#D4AF37]/15 blur-3xl" />

                        {/* Top Branding */}
                        <div className="relative z-10 px-10 pt-9 pb-2">
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div
                                        className="flex h-11 w-11 items-center justify-center rounded-xl p-[1px] shadow-[0_0_24px_-4px_rgba(212,175,55,0.6)]"
                                        style={{
                                            background:
                                                'linear-gradient(135deg, #D4AF37 0%, #F5C451 100%)',
                                        }}
                                    >
                                        <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#0B1120]/90">
                                            <GraduationCap className="h-5 w-5 text-[#F5C451]" />
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-base font-bold tracking-tight text-white">
                                            SchoolOS
                                        </p>
                                        <p className="text-[11px] font-medium text-[#F5C451]/85">
                                            Student Portal
                                        </p>
                                    </div>
                                </div>

                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#F5C451]">
                                    <Sparkles className="h-3 w-3" />
                                    Student Access
                                </span>
                            </div>

                            <div className="mt-8">
                                <div
                                    className="mb-3.5 h-1 w-14 rounded-full"
                                    style={{
                                        background:
                                            'linear-gradient(135deg, #D4AF37 0%, #F5C451 100%)',
                                    }}
                                />
                                <h1 className="text-3xl xl:text-[34px] font-bold tracking-tight leading-tight text-white">
                                    Your Learning Journey{' '}
                                    <span className="text-[#F5C451]">Starts Here</span>
                                </h1>
                                <p className="mt-3 text-sm text-slate-300 leading-relaxed max-w-md">
                                    Access your academic world, stay connected with your school, and
                                    manage your learning experience in one place.
                                </p>
                            </div>
                        </div>

                        {/* Middle Students Image with Seamless Mask & Midnight Navy/Gold Color Mix */}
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
                                    src="/images/student-campus.jpg"
                                    alt="SchoolOS Students"
                                    className="h-full w-full object-cover object-top scale-105 opacity-90"
                                />
                                {/* Smooth Midnight Navy & Gold Color Mix Overlay */}
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0B1120]/75 via-[#D4AF37]/15 to-[#111827]/60 mix-blend-multiply" />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B1120]/80 via-transparent to-[#0B1120]/80" />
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
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#F5C451]">
                                            <HighlightIcon className="h-4 w-4" />
                                        </span>
                                        <span>{item.text}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right Section — Login Card */}
                    <div className="lg:col-span-6 flex flex-col justify-center p-6 sm:p-10 lg:p-12 bg-[#F8F7F2]">
                        <div className="relative rounded-[20px] border border-stone-200/90 bg-white p-6 sm:p-8 shadow-[0_8px_30px_-8px_rgba(17,24,39,0.08)] overflow-hidden">
                            {/* Subtle Golden Top Accent Bar */}
                            <div
                                className="absolute inset-x-0 top-0 h-1.5"
                                style={{
                                    background:
                                        'linear-gradient(135deg, #D4AF37 0%, #F5C451 100%)',
                                }}
                            />

                            {/* Top Navigation & Mobile Brand */}
                            <div className="flex items-center justify-between gap-3 pt-1">
                                <Link
                                    href="/"
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#111827] transition-colors"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    <span>All Portals</span>
                                </Link>

                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/35 bg-amber-50/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#A67C00]">
                                    <GraduationCap className="h-3.5 w-3.5 text-[#D4AF37]" />
                                    <span>Student Portal</span>
                                </span>
                            </div>

                            {/* Mobile Branding Header */}
                            <div className="mt-5 flex lg:hidden items-center gap-3">
                                <div
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#111827] shadow-sm"
                                    style={{
                                        background:
                                            'linear-gradient(135deg, #D4AF37 0%, #F5C451 100%)',
                                    }}
                                >
                                    <GraduationCap className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-[#111827]">SchoolOS</p>
                                    <p className="text-xs text-[#64748B]">
                                        Your Learning Journey Starts Here
                                    </p>
                                </div>
                            </div>

                            {/* Welcome Heading */}
                            <div className="mt-6 mb-6 text-center">
                                <h2 className="text-2xl font-bold tracking-tight text-[#111827]">
                                    Welcome back
                                </h2>
                                <p className="mt-1 text-sm text-[#64748B]">
                                    Sign in with your student credentials to continue.
                                </p>
                            </div>

                            {/* Flash Status & Error Messages */}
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

                            {/* Login Form */}
                            <form onSubmit={handleSubmit} noValidate className="space-y-5">
                                {/* Email Address */}
                                <div>
                                    <label
                                        htmlFor="email"
                                        className="block text-xs font-bold uppercase tracking-wider text-[#111827] mb-1.5"
                                    >
                                        Email Address
                                    </label>
                                    <div className="relative group">
                                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B] group-focus-within:text-[#A67C00] transition-colors" />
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
                                            placeholder="student@school.edu"
                                            className={`w-full rounded-xl border bg-[#F8F7F2]/60 pl-10 pr-4 py-2.5 text-sm text-[#111827] placeholder-[#64748B]/70 outline-none transition-all duration-200 focus:bg-white focus:ring-4 ${
                                                emailError
                                                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                                                    : 'border-stone-200 focus:border-[#D4AF37] focus:ring-[#D4AF37]/20'
                                            }`}
                                        />
                                    </div>
                                    {emailError && (
                                        <p className="mt-1.5 text-xs font-medium text-rose-600">
                                            {emailError}
                                        </p>
                                    )}
                                </div>

                                {/* Password */}
                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label
                                            htmlFor="password"
                                            className="block text-xs font-bold uppercase tracking-wider text-[#111827]"
                                        >
                                            Password
                                        </label>
                                        <Link
                                            href="/student/forgot-password"
                                            className="text-xs font-semibold text-[#A67C00] hover:text-[#D4AF37] transition-colors"
                                        >
                                            Forgot password?
                                        </Link>
                                    </div>
                                    <div className="relative group">
                                        <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B] group-focus-within:text-[#A67C00] transition-colors" />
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
                                            className={`w-full rounded-xl border bg-[#F8F7F2]/60 pl-10 pr-11 py-2.5 text-sm text-[#111827] placeholder-[#64748B]/70 outline-none transition-all duration-200 focus:bg-white focus:ring-4 ${
                                                passwordError
                                                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                                                    : 'border-stone-200 focus:border-[#D4AF37] focus:ring-[#D4AF37]/20'
                                            }`}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((prev) => !prev)}
                                            aria-label={
                                                showPassword ? 'Hide password' : 'Show password'
                                            }
                                            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#64748B] hover:text-[#111827] transition-colors cursor-pointer"
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-4 w-4" />
                                            ) : (
                                                <Eye className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                    {passwordError && (
                                        <p className="mt-1.5 text-xs font-medium text-rose-600">
                                            {passwordError}
                                        </p>
                                    )}
                                </div>

                                {/* Remember Me */}
                                <div className="flex items-center justify-between">
                                    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            checked={data.remember}
                                            onChange={(e) =>
                                                setData('remember', e.target.checked)
                                            }
                                            className="h-4 w-4 rounded border-stone-300 accent-[#D4AF37] focus:ring-[#D4AF37]/30 cursor-pointer"
                                        />
                                        <span className="text-sm text-[#64748B]">
                                            Remember me
                                        </span>
                                    </label>
                                </div>

                                {/* Golden Sign In Button */}
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-[#0B1120] shadow-[0_8px_24px_-6px_rgba(212,175,55,0.55)] hover:shadow-[0_12px_28px_-6px_rgba(212,175,55,0.7)] hover:brightness-105 active:scale-[0.99] transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#D4AF37]/35 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                                    style={{
                                        background:
                                            'linear-gradient(135deg, #D4AF37 0%, #F5C451 100%)',
                                    }}
                                >
                                    {processing ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            <span>Signing in...</span>
                                        </>
                                    ) : (
                                        <span>Sign in to Student Portal</span>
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
