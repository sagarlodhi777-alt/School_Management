import { Head, Link } from '@inertiajs/react';
import { BookOpenCheck, GraduationCap, Landmark, ShieldCheck, ArrowRight, Users } from 'lucide-react';
import { PANELS } from '../config/panels';

const CARDS = [
    { panel: PANELS.admin, icon: ShieldCheck },
    { panel: PANELS.teacher, icon: BookOpenCheck },
    { panel: PANELS.student, icon: GraduationCap },
    { panel: PANELS.parent, icon: Users },
    { panel: PANELS.accountant, icon: Landmark },
];

export default function Welcome() {
    return (
        <>
            <Head title="Select Portal" />

            <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-center px-4 py-12 sm:px-6">
                <div className="mx-auto max-w-5xl w-full">
                    <div className="text-center max-w-2xl mx-auto">
                        <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-slate-200">
                            School Management System
                        </span>
                        <h1 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight">
                            Choose Your Portal
                        </h1>
                        <p className="mt-3 text-sm sm:text-base text-slate-400">
                            Select your role below to sign in to your dedicated, isolated workspace.
                        </p>
                    </div>

                    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
                        {CARDS.map(({ panel, icon: Icon }) => (
                            <Link
                                key={panel.key}
                                href={panel.loginPath}
                                className="group rounded-2xl border border-slate-800 bg-slate-900/70 p-6 hover:border-slate-700 hover:bg-slate-900 transition flex flex-col justify-between"
                            >
                                <div>
                                    <div className={`h-11 w-11 rounded-xl bg-gradient-to-br ${panel.theme.panelGradient} border border-white/15 flex items-center justify-center text-white shadow-md`}>
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <h2 className="mt-5 text-lg font-bold text-white">{panel.label}</h2>
                                    <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                                        {panel.subtitle}
                                    </p>
                                </div>

                                <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 group-hover:text-white transition">
                                    <span>Sign in</span>
                                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}

