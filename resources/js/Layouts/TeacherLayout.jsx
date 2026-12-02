import { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useSidebarScroll } from '../hooks/useSidebarScroll';
import {
    AlertCircle,
    Award,
    Bell,
    BookOpen,
    BookOpenCheck,
    Calendar,
    CheckCircle2,
    ClipboardCheck,
    LayoutDashboard,
    LogOut,
    Menu,
    Users,
    X,
} from 'lucide-react';

const NAV_ITEMS = [
    { label: 'Dashboard', href: '/teacher/dashboard', icon: LayoutDashboard },
    { label: 'My Classes & Students', href: '/teacher/classes', icon: Users },
    { label: 'My Timetable', href: '/teacher/timetable', icon: Calendar },
    { label: 'Attendance', href: '/teacher/attendance', icon: ClipboardCheck },
    { label: 'Homework', href: '/teacher/homework', icon: BookOpen },
    { label: 'Examinations', href: '/teacher/exams', icon: Award },
    { label: 'Notifications', href: '/teacher/notifications', icon: Bell },
];

export default function TeacherLayout({ title, subtitle, actions, children }) {
    const { url, props } = usePage();
    const { teacherUser, flash } = props;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const navRef = useSidebarScroll('teacher_sidebar_scroll');

    const handleLogout = (e) => {
        e.preventDefault();
        router.post('/teacher/logout');
    };

    const isActive = (href) => url === href || url.startsWith(`${href}/`) || url.startsWith(`${href}?`);

    const SidebarContent = () => (
        <div className="flex h-full flex-col bg-[#2e1065] text-purple-100">
            <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
                <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-purple-500/30 border border-purple-300/30 flex items-center justify-center text-purple-100">
                        <BookOpenCheck className="h-5 w-5" />
                    </div>
                    <div>
                        <p className="text-sm font-bold tracking-tight text-white">SchoolOS</p>
                        <p className="text-[11px] font-medium text-purple-200/70">Teacher Panel</p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="lg:hidden rounded-lg p-1 text-purple-300 hover:text-white"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <nav ref={navRef} className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
                {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setSidebarOpen(false)}
                            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                                active
                                    ? 'bg-purple-600 text-white shadow-sm'
                                    : 'text-purple-100/80 hover:bg-white/10 hover:text-white'
                            }`}
                        >
                            <Icon className="h-4 w-4 shrink-0" />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="border-t border-white/10 p-4">
                {teacherUser && (
                    <div className="mb-3 rounded-xl bg-white/5 px-3 py-2.5">
                        <p className="text-xs font-semibold text-white truncate">{teacherUser.name}</p>
                        <p className="text-[11px] text-purple-200/70 truncate">{teacherUser.email}</p>
                    </div>
                )}
                <form onSubmit={handleLogout}>
                    <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-purple-100 hover:bg-white/10 hover:text-white transition"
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

            <div className="min-h-screen bg-slate-50 flex">
                <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
                    <SidebarContent />
                </aside>

                {sidebarOpen && (
                    <div className="fixed inset-0 z-50 lg:hidden flex">
                        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
                        <div className="relative w-64 max-w-full h-full z-10">
                            <SidebarContent />
                        </div>
                    </div>
                )}

                <div className="flex-1 min-w-0 flex flex-col">
                    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
                        <div className="px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3 min-w-0">
                                <button
                                    type="button"
                                    onClick={() => setSidebarOpen(true)}
                                    className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                                >
                                    <Menu className="h-5 w-5" />
                                </button>
                                <div className="min-w-0">
                                    <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">{title}</h1>
                                    {subtitle && <p className="text-xs sm:text-sm text-slate-500 truncate">{subtitle}</p>}
                                </div>
                            </div>
                            {actions && <div className="shrink-0">{actions}</div>}
                        </div>
                    </header>

                    <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 space-y-5">
                        {flash?.status && (
                            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                                <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-emerald-600" />
                                <span>{flash.status}</span>
                            </div>
                        )}
                        {flash?.error && (
                            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-rose-600" />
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

