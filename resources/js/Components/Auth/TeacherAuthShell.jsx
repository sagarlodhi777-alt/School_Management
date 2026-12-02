import { Head } from '@inertiajs/react';
import { BarChart3, CalendarDays, FolderOpen } from 'lucide-react';

export default function TeacherAuthShell({ headTitle, headingLeft, headingRight, subtitle, children }) {
    return (
        <>
            <Head title={headTitle} />

            <div className="relative min-h-screen w-full bg-[#EAF4F0] flex items-center justify-center p-4 sm:p-6 lg:p-10 overflow-hidden">
                {/* Soft Blurred Faculty Classroom Background */}
                <div
                    className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-45 blur-[2px] scale-105"
                    style={{ backgroundImage: "url('/images/teachers-faculty.jpg')" }}
                />
                <div className="pointer-events-none absolute inset-0 bg-[#E7F8EF]/35" />

                {/* Main Centered Split Container */}
                <div className="relative z-10 w-full max-w-[1020px] rounded-[25px] bg-white shadow-[0_24px_60px_rgba(0,59,45,0.2)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                    {/* Left Section – College Branding */}
                    <div className="lg:col-span-5 relative bg-gradient-to-br from-[#004D35] via-[#003B2D] to-[#00291E] text-white flex flex-col justify-between overflow-hidden min-h-[500px]">
                        {/* Green Curved Decorative Wave */}
                        <svg
                            className="pointer-events-none absolute top-0 right-0 w-52 h-80 opacity-85"
                            viewBox="0 0 220 360"
                            fill="none"
                        >
                            <path d="M220 0C165 110 130 215 10 360H220V0Z" fill="#008C55" fillOpacity="0.48" />
                        </svg>

                        {/* Top Branding Header */}
                        <div className="relative z-10 px-7 pt-7 pb-3">
                            <div className="flex items-center gap-3.5">
                                {/* Education Emblem SVG */}
                                <div className="shrink-0">
                                    <svg className="h-14 w-14" viewBox="0 0 64 64" fill="none">
                                        <path d="M32 6L34.5 11.2L40.2 12L36 16L37 21.7L32 19L27 21.7L28 16L23.8 12L29.5 11.2L32 6Z" fill="#FFC928" />
                                        <path d="M18 24C18 24 25 22 32 26C39 22 46 24 46 24V42C46 42 39 40 32 44C25 40 18 42 18 42V24Z" fill="#FFFFFF" stroke="#008C55" strokeWidth="1.5" />
                                        <path d="M32 26V44" stroke="#003B2D" strokeWidth="1.5" />
                                        <path d="M14 20C10 27 10 39 17 47C21 51 26 53 31 53" stroke="#FFC928" strokeWidth="2.4" strokeLinecap="round" />
                                        <path d="M50 20C54 27 54 39 47 47C43 51 38 53 33 53" stroke="#FFC928" strokeWidth="2.4" strokeLinecap="round" />
                                    </svg>
                                </div>

                                <div className="h-12 w-px bg-white/30" />

                                <div>
                                    <p className="text-[15px] font-extrabold tracking-wide leading-tight text-white">
                                        DEV DRISHTI
                                        <br />
                                        MAHAVIDYALAYA
                                    </p>
                                    <p className="mt-1 text-xs italic text-[#E7F8EF]/90 tracking-wide">
                                        Learn • Lead • Grow
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5">
                                <h1 className="text-[32px] font-extrabold leading-tight tracking-tight text-white">
                                    Teacher <span className="text-[#FFC928]">Panel</span>
                                </h1>
                                <p className="mt-2 text-sm text-[#E7F8EF]/90 leading-snug">
                                    Faculty Workspace &amp;
                                    <br />
                                    Academic Delivery
                                </p>
                            </div>
                        </div>

                        {/* Middle Faculty Image with Seamless Mask & Green Color Mix */}
                        <div className="relative z-10 mt-1">
                            <div className="relative h-56 sm:h-60 w-full overflow-hidden">
                                <img
                                    src="/images/teachers-faculty.jpg"
                                    alt="Dev Drishti Mahavidyalaya Faculty"
                                    className="h-full w-full object-cover object-top scale-105 opacity-90"
                                    style={{
                                        maskImage: 'linear-gradient(to bottom, transparent 0%, black 22%, black 72%, transparent 100%)',
                                        WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 22%, black 72%, transparent 100%)',
                                    }}
                                />
                                {/* Smooth Green Color Mix Overlay */}
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#003B2D]/65 via-[#008C55]/20 to-[#004D35]/45 mix-blend-multiply" />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#003B2D]/70 via-transparent to-[#003B2D]/70" />
                            </div>

                            {/* Bottom 3 Feature Points */}
                            <div className="relative bg-gradient-to-t from-[#00291E] via-[#003B2D] to-[#003B2D]/90 px-5 pt-4 pb-7">
                                <div className="relative z-10 grid grid-cols-3 gap-2 text-center">
                                    <div className="flex flex-col items-center gap-1.5">
                                        <span className="h-8 w-8 rounded-full border border-white/40 bg-white/10 flex items-center justify-center">
                                            <CalendarDays className="h-4 w-4 text-white" />
                                        </span>
                                        <span className="text-[11px] leading-tight font-medium text-white">
                                            View Your Classes &amp; Students
                                        </span>
                                    </div>
                                    <div className="flex flex-col items-center gap-1.5">
                                        <span className="h-8 w-8 rounded-full border border-white/40 bg-white/10 flex items-center justify-center">
                                            <BarChart3 className="h-4 w-4 text-white" />
                                        </span>
                                        <span className="text-[11px] leading-tight font-medium text-white">
                                            Manage Attendance &amp; Marks
                                        </span>
                                    </div>
                                    <div className="flex flex-col items-center gap-1.5">
                                        <span className="h-8 w-8 rounded-full border border-white/40 bg-white/10 flex items-center justify-center">
                                            <FolderOpen className="h-4 w-4 text-white" />
                                        </span>
                                        <span className="text-[11px] leading-tight font-medium text-white">
                                            Access Resources &amp; Updates
                                        </span>
                                    </div>
                                </div>

                                {/* Bottom Yellow Decorative Wave */}
                                <svg
                                    className="pointer-events-none absolute bottom-0 right-0 w-44 h-12"
                                    viewBox="0 0 200 50"
                                    fill="none"
                                >
                                    <path d="M35 50C105 40 155 20 200 0V50H35Z" fill="#FFC928" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Right Section – Form Container */}
                    <div className="lg:col-span-7 relative bg-white px-7 py-8 sm:px-12 sm:py-11 flex flex-col justify-between">
                        {/* Top-Right Teacher / Classroom Illustration */}
                        <div className="pointer-events-none absolute top-6 right-7 text-[#008C55]/35">
                            <svg className="h-20 w-24" viewBox="0 0 96 80" fill="currentColor">
                                <rect x="34" y="6" width="54" height="36" rx="4" fill="none" stroke="currentColor" strokeWidth="3.5" />
                                <circle cx="20" cy="18" r="7" />
                                <path d="M10 34C10 29 14 27 20 27C25 27 28 29 30 33L46 21L48 24L31 38V56H10V34Z" />
                                <circle cx="44" cy="54" r="5" />
                                <path d="M36 68C36 63 39 61 44 61C49 61 52 63 52 68V72H36V68Z" />
                                <circle cx="62" cy="54" r="5" />
                                <path d="M54 68C54 63 57 61 62 61C67 61 70 63 70 68V72H54V68Z" />
                                <circle cx="80" cy="54" r="5" />
                                <path d="M72 68C72 63 75 61 80 61C85 61 88 63 88 68V72H72V68Z" />
                            </svg>
                        </div>

                        <div className="relative z-10">
                            <div className="text-center">
                                <h2 className="text-3xl font-extrabold tracking-tight text-[#18332B]">
                                    {headingLeft}{' '}
                                    {headingRight && <span className="text-[#008C55]">{headingRight}</span>}
                                </h2>
                                {/* Green & Yellow Decorative Underline */}
                                <div className="mt-2 flex items-center justify-center gap-1.5">
                                    <span className="h-1 w-14 rounded-full bg-[#008C55]" />
                                    <span className="h-1 w-12 rounded-full bg-[#FFC928]" />
                                </div>
                                <p className="mt-3 text-sm text-slate-600">{subtitle}</p>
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
                            <p className="mt-1.5 text-center text-xs font-extrabold tracking-wide text-[#004D35]">
                                DEV DRISHTI MAHAVIDYALAYA
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

