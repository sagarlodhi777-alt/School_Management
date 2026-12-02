import { Head, router } from '@inertiajs/react';
import { CheckCircle2, LogOut, ShieldCheck } from 'lucide-react';

export default function PanelDashboardShell({ panel, icon: Icon, user }) {
    const handleLogout = (e) => {
        e.preventDefault();
        router.post(panel.logoutPath);
    };

    return (
        <>
            <Head title={`${panel.label} Dashboard`} />

            <div className="min-h-screen bg-slate-50">
                <header className={`bg-gradient-to-r ${panel.theme.panelGradient} text-white shadow-sm`}>
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center">
                                <Icon className="h-5 w-5" />
                            </div>
                            <div>
                                <h1 className="text-lg font-bold leading-tight">{panel.label}</h1>
                                <p className="text-xs text-white/75">{panel.subtitle}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="hidden sm:block text-right">
                                <p className="text-sm font-semibold">{user.name}</p>
                                <p className="text-xs text-white/75">{user.email}</p>
                            </div>
                            <form onSubmit={handleLogout}>
                                <button
                                    type="submit"
                                    className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-3.5 py-2 text-xs font-semibold text-white transition"
                                >
                                    <LogOut className="h-4 w-4" />
                                    <span>Logout</span>
                                </button>
                            </form>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                            <div>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    Authenticated via {panel.key} guard
                                </span>
                                <h2 className="mt-3 text-2xl font-bold text-slate-900">
                                    Welcome, {user.name}
                                </h2>
                                <p className="mt-1 text-sm text-slate-600">
                                    You are signed in to the protected {panel.label} dashboard.
                                </p>
                            </div>

                            <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-xs text-slate-600 space-y-1">
                                <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                                    <span>Session Verified</span>
                                </div>
                                <p>Guard: <code className="font-mono font-semibold text-slate-900">{panel.key}</code></p>
                                <p>Status: <code className="font-mono font-semibold text-emerald-700">{user.status}</code></p>
                            </div>
                        </div>

                        <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center">
                            <p className="text-sm font-medium text-slate-700">
                                Phase 1 Authentication Placeholder Dashboard
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                Core modules for {panel.label} will be implemented in subsequent phases.
                            </p>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}

