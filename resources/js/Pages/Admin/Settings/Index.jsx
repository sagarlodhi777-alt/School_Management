import { useForm } from '@inertiajs/react';
import { Building2, Save, Sliders } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import { Card, CardHeader } from '../../../Components/UI/Card';
import FormField from '../../../Components/UI/FormField';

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
        <AdminLayout
            title="System Settings"
            subtitle="Configure school profile, academic thresholds, and general preferences"
        >
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    post('/admin/settings');
                }}
                className="max-w-3xl space-y-6 animate-erp-fade-up"
            >
                <Card>
                    <CardHeader icon={Building2} title="School Profile" subtitle="Official institution details used across portals and reports" />
                    <div className="p-5 sm:p-6 grid sm:grid-cols-2 gap-4">
                        <FormField label="School Name" htmlFor="school_name" required error={errors.school_name}>
                            <input
                                id="school_name"
                                type="text"
                                value={data.school_name}
                                onChange={(e) => setData('school_name', e.target.value)}
                                className="erp-input"
                            />
                        </FormField>
                        <FormField label="School Code" htmlFor="school_code" error={errors.school_code}>
                            <input
                                id="school_code"
                                type="text"
                                value={data.school_code}
                                onChange={(e) => setData('school_code', e.target.value)}
                                className="erp-input"
                            />
                        </FormField>
                        <FormField label="Official Email" htmlFor="school_email" error={errors.school_email}>
                            <input
                                id="school_email"
                                type="email"
                                value={data.school_email}
                                onChange={(e) => setData('school_email', e.target.value)}
                                className="erp-input"
                            />
                        </FormField>
                        <FormField label="Phone" htmlFor="school_phone" error={errors.school_phone}>
                            <input
                                id="school_phone"
                                type="text"
                                value={data.school_phone}
                                onChange={(e) => setData('school_phone', e.target.value)}
                                className="erp-input"
                            />
                        </FormField>
                        <FormField label="Principal Name" htmlFor="principal_name" error={errors.principal_name}>
                            <input
                                id="principal_name"
                                type="text"
                                value={data.principal_name}
                                onChange={(e) => setData('principal_name', e.target.value)}
                                className="erp-input"
                            />
                        </FormField>
                        <FormField label="Address" htmlFor="school_address" error={errors.school_address}>
                            <input
                                id="school_address"
                                type="text"
                                value={data.school_address}
                                onChange={(e) => setData('school_address', e.target.value)}
                                className="erp-input"
                            />
                        </FormField>
                    </div>
                </Card>

                <Card>
                    <CardHeader icon={Sliders} title="Academic & General Settings" subtitle="Thresholds and currency formatting" />
                    <div className="p-5 sm:p-6 grid sm:grid-cols-2 gap-4">
                        <FormField label="Currency Symbol" htmlFor="currency_symbol" error={errors.currency_symbol}>
                            <input
                                id="currency_symbol"
                                type="text"
                                value={data.currency_symbol}
                                onChange={(e) => setData('currency_symbol', e.target.value)}
                                className="erp-input"
                            />
                        </FormField>
                        <FormField label="Minimum Attendance %" htmlFor="attendance_min_percentage" error={errors.attendance_min_percentage}>
                            <input
                                id="attendance_min_percentage"
                                type="number"
                                value={data.attendance_min_percentage}
                                onChange={(e) => setData('attendance_min_percentage', e.target.value)}
                                className="erp-input"
                            />
                        </FormField>
                    </div>
                    <div className="px-5 sm:px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                        <Button type="submit" loading={processing} icon={Save}>
                            {processing ? 'Saving...' : 'Save Settings'}
                        </Button>
                    </div>
                </Card>
            </form>
        </AdminLayout>
    );
}
