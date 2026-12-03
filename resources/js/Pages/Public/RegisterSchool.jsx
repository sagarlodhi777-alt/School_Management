import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { School, UserCheck, CreditCard } from 'lucide-react';

export default function RegisterSchool({ plans = [] }) {
    const [step, setStep] = useState(1);
    const { data, setData, post, processing, errors } = useForm({
        school_name: '',
        school_code: '',
        school_email: '',
        contact_number: '',
        address: '',
        city: '',
        state: '',
        country: 'India',
        pin_code: '',
        website: '',
        school_type: 'K-12',
        board_affiliation: 'CBSE',
        principal_name: '',
        admin_name: '',
        admin_email: '',
        admin_mobile: '',
        password: '',
        password_confirmation: '',
        plan_id: plans[0]?.id || '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/register-school');
    };

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-10 dark:bg-slate-950">
            <Head title="Register Your School — SchoolOS SaaS" />

            <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                        SchoolOS Multi-School Onboarding
                    </h1>
                    <p className="text-sm text-slate-500">
                        Launch your isolated school ERP workspace in 3 guided steps.
                    </p>
                </div>

                {/* Progress Steps */}
                <div className="mb-6 grid grid-cols-3 gap-2 text-xs font-semibold">
                    {[
                        { id: 1, label: '1. School Profile', icon: School },
                        { id: 2, label: '2. Administrator', icon: UserCheck },
                        { id: 3, label: '3. Plan & Launch', icon: CreditCard },
                    ].map((s) => (
                        <button
                            key={s.id}
                            type="button"
                            onClick={() => setStep(s.id)}
                            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 ${
                                step === s.id
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                        >
                            <s.icon className="h-3.5 w-3.5" /> {s.label}
                        </button>
                    ))}
                </div>

                <form onSubmit={submit} className="space-y-4">
                    {step === 1 && (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <input
                                type="text"
                                placeholder="School Name *"
                                value={data.school_name}
                                onChange={(e) => setData('school_name', e.target.value)}
                                className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                required
                            />
                            <input
                                type="text"
                                placeholder="Unique School Code (e.g. SUNRISE) *"
                                value={data.school_code}
                                onChange={(e) => setData('school_code', e.target.value)}
                                className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                required
                            />
                            <input
                                type="email"
                                placeholder="Official School Email *"
                                value={data.school_email}
                                onChange={(e) => setData('school_email', e.target.value)}
                                className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                required
                            />
                            <input
                                type="text"
                                placeholder="Contact Number"
                                value={data.contact_number}
                                onChange={(e) => setData('contact_number', e.target.value)}
                                className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                            />
                            <input
                                type="text"
                                placeholder="Board / Affiliation"
                                value={data.board_affiliation}
                                onChange={(e) => setData('board_affiliation', e.target.value)}
                                className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                            />
                            <input
                                type="text"
                                placeholder="Principal Name"
                                value={data.principal_name}
                                onChange={(e) => setData('principal_name', e.target.value)}
                                className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                            />
                            <button
                                type="button"
                                onClick={() => setStep(2)}
                                className="sm:col-span-2 rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white"
                            >
                                Next: Administrator Setup
                            </button>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <input
                                type="text"
                                placeholder="Administrator Name *"
                                value={data.admin_name}
                                onChange={(e) => setData('admin_name', e.target.value)}
                                className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                required
                            />
                            <input
                                type="email"
                                placeholder="Administrator Login Email *"
                                value={data.admin_email}
                                onChange={(e) => setData('admin_email', e.target.value)}
                                className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                required
                            />
                            <input
                                type="password"
                                placeholder="Password (min 8 chars + number) *"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                required
                            />
                            <input
                                type="password"
                                placeholder="Confirm Password *"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setStep(3)}
                                className="sm:col-span-2 rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white"
                            >
                                Next: Select Plan
                            </button>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                {plans.map((p) => (
                                    <label
                                        key={p.id}
                                        className={`cursor-pointer rounded-xl border p-3 text-sm ${
                                            String(data.plan_id) === String(p.id)
                                                ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40'
                                                : 'border-slate-200 dark:border-slate-700'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="plan_id"
                                            value={p.id}
                                            checked={String(data.plan_id) === String(p.id)}
                                            onChange={() => setData('plan_id', p.id)}
                                            className="mr-2"
                                        />
                                        <span className="font-bold">{p.name}</span>
                                        <div className="mt-1 text-xs text-slate-500">
                                            ₹{p.monthly_price}/mo • {p.trial_days}d trial
                                        </div>
                                    </label>
                                ))}
                            </div>

                            {Object.values(errors).length > 0 && (
                                <div className="rounded-lg bg-rose-50 p-3 text-xs text-rose-700">
                                    {Object.values(errors).join(' ')}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                                {processing ? 'Provisioning School...' : 'Complete Registration & Launch Workspace'}
                            </button>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
}
