import { useMemo, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useSidebarScroll } from '../hooks/useSidebarScroll';
import ThemeToggle from '../Components/UI/ThemeToggle';
import {
    AlertCircle,
    Award,
    Bell,
    BookOpen,
    Bus,
    Calendar,
    CheckCircle2,
    ClipboardCheck,
    CreditCard,
    GraduationCap,
    LayoutDashboard,
    LogOut,
    Menu,
    School,
    User,
    X,
} from 'lucide-react';

const NAV_ITEMS = [
    { label: 'Dashboard', href: '/student/dashboard', icon: LayoutDashboard },
    { label: 'My Profile', href: '/student/profile', icon: User },
    { label: 'My Academics', href: '/student/academics', icon: School },
    { label: 'My Timetable', href: '/student/timetable', icon: Calendar },
    { label: 'Attendance', href: '/student/attendance', icon: ClipboardCheck },
    { label: 'Homework', href: '/student/homework', icon: BookOpen },
    { label: 'Examinations & Results', href: '/student/exams', icon: Award },
    { label: 'Fees & Receipts', href: '/student/fees', icon: CreditCard },
    { label: 'My Transport', href: '/student/transport', icon: Bus },
    { label: 'Library', href: '/student/library', icon: BookOpen },
    { label: 'Reports & PDF Center', href: '/reports/center', icon: Award },
    { label: 'Notifications', href: '/student/notifications', icon: Bell },
];

function getActiveNavHref(currentUrl) {
    const pathname = (currentUrl || '').split('?')[0];

    let bestMatch = null;
    for (const item of NAV_ITEMS) {
        const isExactOrNested =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
        if (isExactOrNested) {
            if (!bestMatch || item.href.length > bestMatch.length) {
                bestMatch = item.href;
            }
        }
    }

    return bestMatch;
}

function getInitials(name) {
    if (!name) return 'ST';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function StudentLayout({ title, subtitle, headerBadge, actions, children }) {
    const { url, props } = usePage();
    const { studentUser, flash } = props;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const navRef = useSidebarScroll('student_sidebar_scroll');

    const activeHref = useMemo(() => getActiveNavHref(url), [url]);

    const handleLogout = (e) => {
        e.preventDefault();
        router.post('/student/logout');
    };

    const SidebarContent = () => (
        <div className="relative flex h-full flex-col bg-[#111827] text-slate-100 select-none border-r border-white/[0.06]">
            {/* Subtle top golden ambient glow */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#D4AF37]/14 via-[#F5C451]/5 to-transparent" />

            {/* Brand Header */}
            <div className="relative flex items-center justify-between px-5 py-5 border-b border-white/[0.07]">
                <Link
                    href="/student/dashboard"
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center gap-3 group"
                >
                    <div
                        className="relative h-10 w-10 rounded-xl p-[1px] shadow-[0_0_20px_-4px_rgba(212,175,55,0.55)] transition-transform duration-200 group-hover:scale-105"
                        style={{ background: 'linear-gradient(135deg, #D4AF37 0%, #F5C451 100%)' }}
                    >
                        <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#111827]/90 backdrop-blur-sm">
                            <GraduationCap className="h-5 w-5 text-[#F5C451]" />
                        </div>
                    </div>
                    <div>
                        <div className="flex items-center gap-1.5">
                            <p className="text-[15px] font-bold tracking-tight text-white">SchoolOS</p>
                            <span className="rounded-md bg-[#D4AF37]/20 border border-[#D4AF37]/35 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#F5C451]">
                                Student
                            </span>
                        </div>
                        <p className="text-[11px] font-medium text-slate-400">Student Portal</p>
                    </div>
                </Link>
                <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close navigation"
                    className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            {/* Navigation */}
            <nav
                ref={navRef}
                aria-label="Student Navigation"
                className="relative flex-1 overflow-y-auto sidebar-scroll px-3 py-5 space-y-6 scroll-smooth"
            >
                <div>
                    <p className="px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                        Academic Portal
                    </p>
                    <div className="mt-2.5 space-y-1">
                        {NAV_ITEMS.map((item) => {
                            const Icon = item.icon;
                            const active = activeHref === item.href;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setSidebarOpen(false)}
                                    aria-current={active ? 'page' : undefined}
                                    className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200 ${
                                        active
                                            ? 'bg-gradient-to-r from-[#D4AF37]/22 via-[#F5C451]/10 to-transparent text-white shadow-[inset_0_0_0_1px_rgba(212,175,55,0.38),0_4px_16px_-4px_rgba(212,175,55,0.2)]'
                                            : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                                    }`}
                                >
                                    {/* Active left golden accent indicator */}
                                    <span
                                        className={`absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full transition-all duration-200 ${
                                            active
                                                ? 'opacity-100 shadow-[0_0_10px_rgba(245,196,81,0.85)]'
                                                : 'opacity-0'
                                        }`}
                                        style={
                                            active
                                                ? { background: 'linear-gradient(180deg, #F5C451 0%, #D4AF37 100%)' }
                                                : undefined
                                        }
                                    />
                                    <Icon
                                        className={`h-4 w-4 shrink-0 transition-colors duration-200 ${
                                            active
                                                ? 'text-[#F5C451]'
                                                : 'text-slate-400 group-hover:text-[#F5C451]/80'
                                        }`}
                                    />
                                    <span className="truncate">{item.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </nav>

            {/* Student Profile & Sign Out */}
            <div className="relative border-t border-white/[0.07] p-4 bg-[#0B101B]/80">
                {studentUser && (
                    <div className="mb-3 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.04] px-3 py-2.5">
                        <div
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-[#111827] shadow-sm"
                            style={{ background: 'linear-gradient(135deg, #D4AF37 0%, #F5C451 100%)' }}
                        >
                            {getInitials(studentUser.name)}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-white truncate">{studentUser.name}</p>
                            <p className="text-[11px] text-slate-400 truncate">
                                {studentUser.admission_no || studentUser.email}
                            </p>
                        </div>
                    </div>
                )}
                <form onSubmit={handleLogout}>
                    <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-rose-500/15 hover:border-rose-400/30 hover:text-rose-200 transition-all duration-200 cursor-pointer"
                    >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Sign Out</span>
                    </button>
                </form>
            </div>
        </div>
    );

    return (
        <>
            <Head title={title} />

            <div className="min-h-screen bg-[#F8F7F2] text-[#1F2937] dark:bg-slate-950 dark:text-slate-100 flex">
                {/* Desktop Sidebar */}
                <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
                    <SidebarContent />
                </aside>

                {/* Mobile Sidebar Drawer */}
                {sidebarOpen && (
                    <div className="fixed inset-0 z-50 lg:hidden flex animate-erp-fade-in">
                        <div
                            className="fixed inset-0 bg-[#111827]/75 backdrop-blur-xs transition-opacity"
                            onClick={() => setSidebarOpen(false)}
                        />
                        <div className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
                            <SidebarContent />
                        </div>
                    </div>
                )}

                {/* Main Content */}
                <div className="flex-1 min-w-0 flex flex-col">
                    <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-stone-200/80 dark:border-slate-800">
                        <div className="px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                            <div className="flex items-center gap-3 min-w-0">
                                <button
                                    type="button"
                                    onClick={() => setSidebarOpen(true)}
                                    aria-label="Open navigation"
                                    className="lg:hidden rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-slate-600 dark:text-slate-300 hover:bg-stone-50"
                                >
                                    <Menu className="h-5 w-5" />
                                </button>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span
                                            className="hidden sm:inline-block h-5 w-1 rounded-full"
                                            style={{ background: 'linear-gradient(180deg, #D4AF37 0%, #F5C451 100%)' }}
                                        />
                                        <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#1F2937] dark:text-white truncate">
                                            {title}
                                        </h1>
                                    </div>
                                    {subtitle && (
                                        <p className="text-xs sm:text-sm text-[#6B7280] dark:text-slate-400 truncate mt-0.5 sm:pl-3">
                                            {subtitle}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                {headerBadge}
                                <Link
                                    href="/student/notifications"
                                    aria-label="Notifications"
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-stone-50 dark:hover:bg-slate-700 transition-colors"
                                >
                                    <Bell className="h-4 w-4" />
                                </Link>
                                <ThemeToggle />
                                {actions}
                            </div>
                        </div>
                    </header>

                    <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-erp-fade-in">
                        {flash?.status && (
                            <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200/80 bg-emerald-50/90 px-4 py-3 text-sm text-emerald-800 shadow-xs">
                                <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[#10B981]" />
                                <span>{flash.status}</span>
                            </div>
                        )}
                        {flash?.error && (
                            <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200/80 bg-rose-50/90 px-4 py-3 text-sm text-rose-800 shadow-xs">
                                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-[#E11D48]" />
                                <span>{flash.error}</span>
                            </div>
                        )}
                        {children}
                    </main>
                </div>
            </div>
        </>
    );
}
