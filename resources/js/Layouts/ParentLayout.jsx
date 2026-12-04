import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { useSidebarScroll } from '../hooks/useSidebarScroll';
import {
    Award,
    Bell,
    BookOpen,
    Bus,
    CalendarCheck2,
    CalendarDays,
    CalendarOff,
    Clock,
    CreditCard,
    GraduationCap,
    LayoutDashboard,
    LogOut,
    Menu,
    MessageSquare,
    Sparkles,
    Users,
    X,
} from 'lucide-react';
import ThemeToggle from '../Components/UI/ThemeToggle';

const NAV_ITEMS = [
    { label: 'Dashboard', href: '/parent/dashboard', icon: LayoutDashboard },
    { label: 'My Children', href: '/parent/children', icon: Users },
    { label: 'Attendance', href: '/parent/attendance', icon: CalendarCheck2 },
    { label: 'Exams & Results', href: '/parent/exams', icon: Award },
    { label: 'Homework', href: '/parent/homework', icon: BookOpen },
    { label: 'Fees & Payments', href: '/parent/fees', icon: CreditCard },
    { label: 'Transport', href: '/parent/transport', icon: Bus },
    { label: 'Library', href: '/parent/library', icon: BookOpen },
    { label: 'Timetable', href: '/parent/timetable', icon: Clock },
    { label: 'Leave Requests', href: '/parent/leave-requests', icon: CalendarOff },
    { label: 'Teacher Messages', href: '/parent/messages', icon: MessageSquare },
    { label: 'Events & Notices', href: '/parent/events', icon: CalendarDays },
    { label: 'Reports & PDF Center', href: '/reports/center', icon: Award },
    { label: 'Notifications', href: '/parent/notifications', icon: Bell },
];

export default function ParentLayout({ title, subtitle, actions, children }) {
    const { url, props } = usePage();
    const { parentUser, flash } = props;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const navRef = useSidebarScroll('parent_sidebar_scroll');

    const handleLogout = () => {
        router.post('/parent/logout');
    };

    const isActive = (href) => url === href || url.startsWith(`${href}/`) || url.startsWith(`${href}?`);

    const sidebarContent = (
        <div className="flex h-full flex-col bg-gradient-to-b from-[#070B19] via-[#0B1120] to-[#0F172A] text-white">
            <div className="flex items-center justify-between px-5 py-5 border-b border-amber-500/15">
                <Link href="/parent/dashboard" className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 shadow-lg shadow-amber-500/20">
                        <GraduationCap className="h-5 w-5" />
                    </div>
                    <div>
                        <div className="flex items-center gap-1.5">
                            <span className="text-base font-bold tracking-tight text-white">SchoolOS</span>
                            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                        </div>
                        <p className="text-[11px] font-medium text-amber-300/80">Parent Portal</p>
                    </div>
                </Link>
                <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <nav ref={navRef} className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
                {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setSidebarOpen(false)}
                            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                                active
                                    ? 'bg-gradient-to-r from-amber-500/20 to-amber-400/10 text-amber-300 border border-amber-400/25 shadow-sm'
                                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                            }`}
                        >
                            <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-amber-400' : 'text-slate-400'}`} />
                            <span className="truncate">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-amber-500/15 space-y-3">
                <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                    <p className="text-xs font-semibold text-white truncate">{parentUser?.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{parentUser?.email}</p>
                </div>
                <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 rounded-xl border border-amber-400/20 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 transition-colors"
                >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#FFFDF8] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
            <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200/80 dark:border-slate-800 sticky top-0 h-screen">
                {sidebarContent}
            </aside>

            {sidebarOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
                    <aside className="relative z-10 w-64 h-full shadow-2xl">{sidebarContent}</aside>
                </div>
            )}

            <div className="flex-1 flex flex-col min-w-0">
                <header className="sticky top-0 z-30 border-b border-stone-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
                    <div className="px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <button
                                type="button"
                                onClick={() => setSidebarOpen(true)}
                                className="lg:hidden rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-slate-600 dark:text-slate-300"
                            >
                                <Menu className="h-5 w-5" />
                            </button>
                            <div className="min-w-0">
                                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
                                    {title}
                                </h1>
                                {subtitle && (
                                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
                                        {subtitle}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                            <Link
                                href="/parent/notifications"
                                className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                                title="Notifications"
                            >
                                <Bell className="h-4 w-4" />
                            </Link>
                            <ThemeToggle />
                            {actions}
                        </div>
                    </div>
                </header>

                <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 space-y-6">
                    {flash?.status && (
                        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-sm font-medium text-emerald-800 dark:text-emerald-300">
                            {flash.status}
                        </div>
                    )}
                    {flash?.error && (
                        <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm font-medium text-rose-800 dark:text-rose-300">
                            {flash.error}
                        </div>
                    )}
                    {children}
                </main>
            </div>
        </div>
    );
}
