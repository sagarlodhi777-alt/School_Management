import { useState } from 'react';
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

export default function AdminLayout({ title, subtitle, actions, children }) {
    const { url, props } = usePage();
    const { adminUser, flash } = props;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const navRef = useSidebarScroll('admin_sidebar_scroll');

    const handleLogout = (e) => {
        e.preventDefault();
        router.post('/admin/logout');
    };

    const isActive = (href) => url === href || url.startsWith(`${href}?`);

    const SidebarContent = () => (
        <div className="flex h-full flex-col bg-[#0b1736] text-slate-100">
            <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
                <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-blue-600/30 border border-blue-400/30 flex items-center justify-center text-blue-200">
                        <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                        <p className="text-sm font-bold tracking-tight text-white">SchoolOS</p>
                        <p className="text-[11px] font-medium text-blue-200/70">Admin Panel</p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="lg:hidden rounded-lg p-1 text-slate-400 hover:text-white"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <nav ref={navRef} className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
                {NAV_GROUPS.map((group) => (
                    <div key={group.label}>
                        <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-blue-200/50">
                            {group.label}
                        </p>
                        <div className="mt-2 space-y-1">
                            {group.items.map((item) => {
                                const Icon = item.icon;
                                const active = isActive(item.href);

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setSidebarOpen(false)}
                                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                                            active
                                                ? 'bg-blue-600 text-white shadow-sm shadow-blue-950/50'
                                                : 'text-slate-300 hover:bg-white/10 hover:text-white'
                                        }`}
                                    >
                                        <Icon className="h-4 w-4 shrink-0" />
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="border-t border-white/10 p-4">
                {adminUser && (
                    <div className="mb-3 rounded-xl bg-white/5 px-3 py-2.5">
                        <p className="text-xs font-semibold text-white truncate">{adminUser.name}</p>
                        <p className="text-[11px] text-blue-200/70 truncate">{adminUser.email}</p>
                    </div>
                )}
                <form onSubmit={handleLogout}>
                    <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 hover:text-white transition"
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
                {/* Desktop Sidebar */}
                <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
                    <SidebarContent />
                </aside>

                {/* Mobile Sidebar Drawer */}
                {sidebarOpen && (
                    <div className="fixed inset-0 z-50 lg:hidden flex">
                        <div
                            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
                            onClick={() => setSidebarOpen(false)}
                        />
                        <div className="relative w-64 max-w-full h-full z-10">
                            <SidebarContent />
                        </div>
                    </div>
                )}

                {/* Main Content */}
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
                                    {subtitle && (
                                        <p className="text-xs sm:text-sm text-slate-500 truncate">{subtitle}</p>
                                    )}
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

