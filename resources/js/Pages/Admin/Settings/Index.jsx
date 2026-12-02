import { useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function AdminSettings({ settings }) {
    const { data, setData, post, processing, errors } = useForm({
        school_name: settings.school_name || 'SchoolOS Academy',
        school_code: settings.school_code || 'SCH-001',
        school_email: settings.school_email || '',
        school_phone: settings.school_phone || '',
        school_address: settings.school_address || '',
        principal_name: settings.principal_name || '',
        currency_symbol: settings.currency_symbol || '$',
        attendance_min_percentage: settings.attendance_min_percentage || '75',
    });

    return (
        <AdminLayout title="System Settings" subtitle="Configure school profile, academic thresholds, and general preferences">
            <form onSubmit={(e) => { e.preventDefault(); post('/admin/settings'); }} className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
                <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">School Profile</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">School Name *</label>
                        <input type="text" value={data.school_name} onChange={(e) => setData('school_name', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                        {errors.school_name && <p className="mt-1 text-xs text-rose-600">{errors.school_name}</p>}
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">School Code</label>
                        <input type="text" value={data.school_code} onChange={(e) => setData('school_code', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Official Email</label>
                        <input type="email" value={data.school_email} onChange={(e) => setData('school_email', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                        <input type="text" value={data.school_phone} onChange={(e) => setData('school_phone', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Principal Name</label>
                        <input type="text" value={data.principal_name} onChange={(e) => setData('principal_name', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
                        <input type="text" value={data.school_address} onChange={(e) => setData('school_address', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                    </div>
                </div>

                <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 pt-2">Academic &amp; General Settings</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Currency Symbol</label>
                        <input type="text" value={data.currency_symbol} onChange={(e) => setData('currency_symbol', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Minimum Attendance %</label>
                        <input type="number" value={data.attendance_min_percentage} onChange={(e) => setData('attendance_min_percentage', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                    </div>
                </div>

                <div className="flex justify-end pt-2">
                    <button type="submit" disabled={processing} className="rounded-xl bg-[#0b1736] px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-900 disabled:opacity-60">
                        {processing ? 'Saving...' : 'Save Settings'}
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}

