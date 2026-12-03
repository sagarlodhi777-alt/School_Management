import { Head } from '@inertiajs/react';
import { BarChart3, GraduationCap, ShieldCheck } from 'lucide-react';

export default function AdminAuthShell({ headTitle, heading, subtitle, children }) {
    return (
        <>
            <Head title={headTitle} />

            <div className="relative min-h-screen w-full bg-[#EAF3FF] flex items-center justify-center p-4 sm:p-6 lg:p-10 overflow-hidden">
                {/* Subtle Blurred School Campus Background */}
                <div
                    className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-55 blur-[2px] scale-105"
                    style={{ backgroundImage: "url('/images/school-campus.jpg')" }}
                />
                <div className="pointer-events-none absolute inset-0 bg-[#EAF3FF]/35" />

                {/* Top-left & Bottom-right Blue Decorative Waves */}
                <svg
                    className="pointer-events-none absolute -top-6 -left-6 w-64 h-44 text-[#0875EF] opacity-90"
                    viewBox="0 0 300 200"
                    fill="none"
                >
                    <path d="M0 0H260C210 80 120 120 0 180V0Z" fill="currentColor" />
                    <path d="M0 0H180C140 55 80 90 0 125V0Z" fill="#062B66" fillOpacity="0.35" />
                </svg>

                <svg
                    className="pointer-events-none absolute -bottom-6 -right-6 w-72 h-44 text-[#0875EF] opacity-90"
                    viewBox="0 0 300 200"
                    fill="none"
                >
                    <path d="M300 200H20C90 120 190 95 300 30V200Z" fill="currentColor" />
                    <path d="M300 200H110C170 145 235 120 300 85V200Z" fill="#001D4D" fillOpacity="0.25" />
                </svg>

                {/* Main Centered Split Container */}
                <div className="relative z-10 w-full max-w-[1020px] rounded-[25px] bg-white shadow-[0_24px_60px_rgba(0,29,77,0.18)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                    {/* Left Side – School Branding */}
                    <div className="lg:col-span-5 relative bg-gradient-to-br from-[#062B66] via-[#042357] to-[#001D4D] text-white flex flex-col justify-between overflow-hidden min-h-[480px]">
                        <svg
                            className="pointer-events-none absolute top-0 right-0 w-48 h-80 opacity-85"
                            viewBox="0 0 200 360"
                            fill="none"
                        >
                            <path d="M200 0C160 110 135 220 20 360H200V0Z" fill="#0875EF" fillOpacity="0.45" />
                        </svg>

                        {/* Top Branding Header */}
                        <div className="relative z-10 px-7 pt-7 pb-4">
                            <div className="flex items-center gap-3.5">
                                <div className="shrink-0">
                                    <svg className="h-14 w-14" viewBox="0 0 64 64" fill="none">
                                        <path d="M32 6L34.5 11.2L40.2 12L36 16L37 21.7L32 19L27 21.7L28 16L23.8 12L29.5 11.2L32 6Z" fill="#FFC928" />
                                        <path d="M18 24C18 24 25 22 32 26C39 22 46 24 46 24V42C46 42 39 40 32 44C25 40 18 42 18 42V24Z" fill="#FFFFFF" stroke="#0875EF" strokeWidth="1.5" />
                                        <path d="M32 26V44" stroke="#062B66" strokeWidth="1.5" />
                                        <path d="M14 20C10 27 10 39 17 47C21 51 26 53 31 53" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
                                        <path d="M50 20C54 27 54 39 47 47C43 51 38 53 33 53" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
                                    </svg>
                                </div>

                                <div className="h-12 w-px bg-white/30" />

                                <div>
                                    <p className="text-[18px] font-extrabold tracking-tight leading-tight text-white">
                                        SchoolOS
                                    </p>
                                    <p className="mt-1 text-xs italic text-blue-100/90 tracking-wide">
                                        Learn • Lead • Grow
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6">
                                <h1 className="text-[28px] sm:text-[30px] font-extrabold leading-tight tracking-tight text-white">
                                    School Management
                                    <br />
                                    <span className="text-[#FFC928]">System</span>
                                </h1>
                                <p className="mt-2.5 text-sm text-blue-100/90 leading-snug max-w-xs">
                                    Smart Education Management for a Better Tomorrow
                                </p>
                            </div>
                        </div>

                        {/* Middle/Lower School Building Image */}
                        <div className="relative z-10 -mt-2">
                            <div
                                className="relative h-48 sm:h-52 w-full overflow-hidden"
                                style={{
                                    maskImage: 'linear-gradient(to bottom, transparent 0%, black 26%, black 74%, transparent 100%)',
                                    WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 26%, black 74%, transparent 100%)',
                                }}
                            >
                                <img
                                    src="/images/school-campus.jpg"
                                    alt="SchoolOS Campus"
                                    className="h-full w-full object-cover object-center scale-105 opacity-90"
                                />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#001D4D]/70 via-[#042357]/25 to-[#062B66]/50 mix-blend-multiply" />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#001D4D]/75 via-transparent to-[#001D4D]/75" />
                            </div>

                            {/* Bottom Feature Points */}
                            <div className="relative -mt-4 px-7 pt-3 pb-6 space-y-2.5">
                                <div className="flex items-center gap-3 text-xs sm:text-[13px] font-medium text-white">
                                    <span className="h-6 w-6 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                                        <GraduationCap className="h-3.5 w-3.5 text-white" />
                                    </span>
                                    <span>Manage Students &amp; Staff</span>
                                </div>
                                <div className="flex items-center gap-3 text-xs sm:text-[13px] font-medium text-white">
                                    <span className="h-6 w-6 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                                        <BarChart3 className="h-3.5 w-3.5 text-white" />
                                    </span>
                                    <span>Track Performance Easily</span>
                                </div>
                                <div className="flex items-center gap-3 text-xs sm:text-[13px] font-medium text-white">
                                    <span className="h-6 w-6 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                                        <ShieldCheck className="h-3.5 w-3.5 text-white" />
                                    </span>
                                    <span>Secure &amp; Reliable System</span>
                                </div>

                                <svg
                                    className="pointer-events-none absolute bottom-0 right-0 w-44 h-14"
                                    viewBox="0 0 200 60"
                                    fill="none"
                                >
                                    <path d="M30 60C105 48 155 25 200 0V60H30Z" fill="#FFC928" />
                                    <path d="M55 60C120 48 165 28 200 8V60H55Z" fill="#FFFFFF" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Right Side – Form Container */}
                    <div className="lg:col-span-7 relative bg-white px-7 py-8 sm:px-12 sm:py-11 flex flex-col justify-between">
                        {/* Top-Right Light-Blue Graduation Cap Illustration */}
                        <div className="pointer-events-none absolute top-6 right-7 text-[#DCE8FB]">
                            <GraduationCap className="h-16 w-16 sm:h-20 sm:w-20" strokeWidth={1.5} />
                        </div>

                        <div className="relative z-10">
                            {/* Centered Heading + Blue & Yellow Underline + Subtitle */}
                            <div className="text-center">
                                <h2 className="text-3xl font-extrabold text-[#001D4D] tracking-tight">
                                    {heading}
                                </h2>
                                <div className="mt-2 flex items-center justify-center gap-1.5">
                                    <span className="h-1 w-14 rounded-full bg-[#0875EF]" />
                                    <span className="h-1 w-12 rounded-full bg-[#FFC928]" />
                                </div>
                                <p className="mt-3 text-sm text-slate-600">
                                    {subtitle}
                                </p>
                            </div>

                            {children}
                        </div>

                        {/* Footer */}
                        <div className="relative z-10 mt-8 pt-4">
                            <div className="flex items-center gap-3">
                                <span className="h-px flex-1 bg-slate-200" />
                                <span className="text-xs text-slate-400 font-medium">Powered by</span>
                                <span className="h-px flex-1 bg-slate-200" />
                            </div>
                            <p className="mt-1.5 text-center text-xs font-extrabold tracking-wide text-[#062B66]">
                                SchoolOS
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

