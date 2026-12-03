import { useMemo, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useSidebarScroll } from '../hooks/useSidebarScroll';
import {
    AlertCircle,
    Award,
    BarChart3,
    Bell,
    BookOpen,
    Calendar,
    CalendarRange,
    CheckCircle2,
    ClipboardCheck,
    Clock,
    FolderKanban,
    GitBranch,
    Layers,
    LayoutDashboard,
    LogOut,
    Menu,
    School,
    Settings,
    ShieldCheck,
    UserCheck,
    Users,
    X,
} from 'lucide-react';

const NAV_GROUPS = [
    {
        label: 'Overview',
        items: [
            { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
        ],
    },
    {
        label: 'Academic Master',
        items: [
            { label: 'Academic Years', href: '/admin/academic/years', icon: Calendar },
            { label: 'Academic Sessions', href: '/admin/academic/sessions', icon: CalendarRange },
            { label: 'Classes', href: '/admin/academic/classes', icon: School },
            { label: 'Sections', href: '/admin/academic/sections', icon: Layers },
            { label: 'Subjects', href: '/admin/academic/subjects', icon: BookOpen },
            { label: 'Class-Subject Map', href: '/admin/academic/class-subjects', icon: GitBranch },
        ],
    },
    {
        label: 'People Management',
        items: [
            { label: 'Students', href: '/admin/students', icon: Users },
            { label: 'Teachers', href: '/admin/teachers', icon: UserCheck },
        ],
    },
    {
        label: 'Fee Oversight',
        items: [
            { label: 'Fee Categories', href: '/admin/fees/categories', icon: FolderKanban },
            { label: 'Fee Overview', href: '/admin/fees/overview', icon: BarChart3 },
        ],
    },
    {
        label: 'Timetable',
        items: [
            { label: 'Periods & Breaks', href: '/admin/timetables/periods', icon: Clock },
            { label: 'Class Timetable', href: '/admin/timetables', icon: Calendar },
            { label: 'Teacher Timetable', href: '/admin/timetables/teacher', icon: UserCheck },
        ],
    },
    {
        label: 'Attendance',
        items: [
            { label: 'Student Attendance', href: '/admin/attendance/students', icon: ClipboardCheck },
            { label: 'Teacher Attendance', href: '/admin/attendance/teachers', icon: UserCheck },
            { label: 'Attendance Reports', href: '/admin/attendance/reports', icon: BarChart3 },
        ],
    },
    {
        label: 'Academics & Exams',
        items: [
            { label: 'Homework Monitor', href: '/admin/homework', icon: BookOpen },
            { label: 'Exam Categories & Grades', href: '/admin/exams/categories', icon: Award },
            { label: 'Examinations', href: '/admin/exams', icon: ClipboardCheck },
        ],
    },
    {
        label: 'Communication & System',
        items: [
            { label: 'Notifications', href: '/admin/notifications', icon: Bell },
            { label: 'Reports & Analytics', href: '/admin/reports', icon: BarChart3 },
            { label: 'System Settings', href: '/admin/settings', icon: Settings },
        ],
    },
];

function getActiveNavHref(currentUrl) {
    const pathname = (currentUrl || '').split('?')[0];
    let bestMatch = null;

    for (const group of NAV_GROUPS) {
        for (const item of group.items) {
            const isExactOrNested =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
            if (isExactOrNested) {
                if (!bestMatch || item.href.length > bestMatch.length) {
                    bestMatch = item.href;
                }
            }
        }
    }

    return bestMatch;
}

function getInitials(name) {
    if (!name) return 'AD';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function AdminLayout({ title, subtitle, headerBadge, actions, children }) {
    const { url, props } = usePage();
    const { adminUser, flash } = props;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const navRef = useSidebarScroll('admin_sidebar_scroll');

    const activeHref = useMemo(() => getActiveNavHref(url), [url]);

    const handleLogout = (e) => {
        e.preventDefault();
        router.post('/admin/logout');
    };

    const SidebarContent = () => (
        <div className="relative flex h-full flex-col bg-[#0B1224] text-slate-100 select-none border-r border-white/[0.06]">
            {/* Subtle top ambient glow */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#2563EB]/12 via-[#4F46E5]/5 to-transparent" />

            {/* Brand Header */}
            <div className="relative flex items-center justify-between px-5 py-5 border-b border-white/[0.07]">
                <Link
                    href="/admin/dashboard"
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center gap-3 group"
                >
                    <div className="relative h-10 w-10 rounded-xl bg-gradient-to-br from-[#2563EB] via-[#4F46E5] to-[#06B6D4] p-[1px] shadow-[0_0_20px_-4px_rgba(37,99,235,0.6)] transition-transform duration-200 group-hover:scale-105">
                        <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#0B1224]/85 backdrop-blur-sm">
                            <ShieldCheck className="h-5 w-5 text-[#06B6D4]" />
                        </div>
                    </div>
                    <div>
                        <div className="flex items-center gap-1.5">
                            <p className="text-[15px] font-bold tracking-tight text-white">SchoolOS</p>
                            <span className="rounded-md bg-[#2563EB]/20 border border-[#2563EB]/30 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-blue-300">
                                ERP
                            </span>
                        </div>
                        <p className="text-[11px] font-medium text-slate-400">Admin Console</p>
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
                aria-label="Admin Navigation"
                className="relative flex-1 overflow-y-auto sidebar-scroll px-3 py-5 space-y-6 scroll-smooth"
            >
                {NAV_GROUPS.map((group) => (
                    <div key={group.label}>
                        <p className="px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                            {group.label}
                        </p>
                        <div className="mt-2 space-y-1">
                            {group.items.map((item) => {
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
                                                ? 'bg-gradient-to-r from-[#2563EB]/25 via-[#4F46E5]/15 to-transparent text-white shadow-[inset_0_0_0_1px_rgba(37,99,235,0.35),0_4px_16px_-4px_rgba(6,182,212,0.22)]'
                                                : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                                        }`}
                                    >
                                        {/* Active left cyan/blue accent indicator */}
                                        <span
                                            className={`absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full transition-all duration-200 ${
                                                active
                                                    ? 'bg-gradient-to-b from-[#06B6D4] to-[#2563EB] opacity-100 shadow-[0_0_10px_rgba(6,182,212,0.8)]'
                                                    : 'opacity-0'
                                            }`}
                                        />
                                        <Icon
                                            className={`h-4 w-4 shrink-0 transition-colors duration-200 ${
                                                active
                                                    ? 'text-[#06B6D4]'
                                                    : 'text-slate-400 group-hover:text-blue-300'
                                            }`}
                                        />
                                        <span className="truncate">{item.label}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* Admin Profile & Logout */}
            <div className="relative border-t border-white/[0.07] p-4 bg-[#080E1C]/60">
                {adminUser && (
                    <div className="mb-3 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.04] px-3 py-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#2563EB] to-[#4F46E5] text-xs font-bold text-white shadow-sm">
                            {getInitials(adminUser.name)}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-white truncate">{adminUser.name}</p>
                            <p className="text-[11px] text-slate-400 truncate">{adminUser.email}</p>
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

            <div className="min-h-screen bg-[#F5F7FC] text-[#111827] flex">
                {/* Desktop Sidebar */}
                <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
                    <SidebarContent />
                </aside>

                {/* Mobile Sidebar Drawer */}
                {sidebarOpen && (
                    <div className="fixed inset-0 z-50 lg:hidden flex animate-erp-fade-in">
                        <div
                            className="fixed inset-0 bg-[#0B1224]/70 backdrop-blur-xs transition-opacity"
                            onClick={() => setSidebarOpen(false)}
                        />
                        <div className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
                            <SidebarContent />
                        </div>
                    </div>
                )}

                {/* Main Content */}
                <div className="flex-1 min-w-0 flex flex-col">
                    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
                        <div className="px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                            <div className="flex items-center gap-3 min-w-0">
                                <button
                                    type="button"
                                    onClick={() => setSidebarOpen(true)}
                                    aria-label="Open navigation"
                                    className="lg:hidden rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 hover:text-[#111827] transition-colors"
                                >
                                    <Menu className="h-5 w-5" />
                                </button>
                                <div className="min-w-0">
                                    <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#111827] truncate">
                                        {title}
                                    </h1>
                                    {subtitle && (
                                        <p className="text-xs sm:text-sm text-[#64748B] truncate mt-0.5">
                                            {subtitle}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {(headerBadge || actions) && (
                                <div className="flex items-center gap-2.5 shrink-0">
                                    {headerBadge}
                                    {actions}
                                </div>
                            )}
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
                                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-[#EF4444]" />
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
