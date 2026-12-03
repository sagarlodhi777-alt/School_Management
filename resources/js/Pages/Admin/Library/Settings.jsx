import { useForm } from '@inertiajs/react';
import { Save, Settings } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import Card, { CardHeader } from '../../../Components/UI/Card';
import FormField from '../../../Components/UI/FormField';

export default function LibrarySettings({ settings }) {
    const { data, setData, post, processing } = useForm({
        max_books_student: settings.max_books_student,
        max_books_staff: settings.max_books_staff,
        student_borrow_days: settings.student_borrow_days,
        staff_borrow_days: settings.staff_borrow_days,
        fine_per_day: settings.fine_per_day,
        grace_period_days: settings.grace_period_days,
        max_fine_limit: settings.max_fine_limit,
        reservation_expiry_days: settings.reservation_expiry_days,
        opening_time: settings.opening_time,
        closing_time: settings.closing_time,
    });

    return (
        <AdminLayout title="Library Settings" subtitle="Configure borrowing limits, loan durations, fine rates, and opening hours">
            <Card padding="p-6">
                <CardHeader icon={Settings} title="Circulation & Fine Policy" subtitle="New issues snapshot these rules without altering active loans" />
                <form onSubmit={(e) => { e.preventDefault(); post('/admin/library/settings'); }} className="mt-5 space-y-4">
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <FormField label="Max Books (Student)" required><input type="number" value={data.max_books_student} onChange={(e) => setData('max_books_student', e.target.value)} className="erp-input" /></FormField>
                        <FormField label="Max Books (Staff)" required><input type="number" value={data.max_books_staff} onChange={(e) => setData('max_books_staff', e.target.value)} className="erp-input" /></FormField>
                        <FormField label="Student Borrow Days" required><input type="number" value={data.student_borrow_days} onChange={(e) => setData('student_borrow_days', e.target.value)} className="erp-input" /></FormField>
                        <FormField label="Staff Borrow Days" required><input type="number" value={data.staff_borrow_days} onChange={(e) => setData('staff_borrow_days', e.target.value)} className="erp-input" /></FormField>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <FormField label="Fine Per Overdue Day" required><input type="number" step="0.01" value={data.fine_per_day} onChange={(e) => setData('fine_per_day', e.target.value)} className="erp-input" /></FormField>
                        <FormField label="Grace Period (Days)" required><input type="number" value={data.grace_period_days} onChange={(e) => setData('grace_period_days', e.target.value)} className="erp-input" /></FormField>
                        <FormField label="Max Fine Limit" required><input type="number" step="0.01" value={data.max_fine_limit} onChange={(e) => setData('max_fine_limit', e.target.value)} className="erp-input" /></FormField>
                        <FormField label="Reservation Expiry (Days)" required><input type="number" value={data.reservation_expiry_days} onChange={(e) => setData('reservation_expiry_days', e.target.value)} className="erp-input" /></FormField>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                        <FormField label="Opening Time" required><input type="time" value={data.opening_time} onChange={(e) => setData('opening_time', e.target.value)} className="erp-input" /></FormField>
                        <FormField label="Closing Time" required><input type="time" value={data.closing_time} onChange={(e) => setData('closing_time', e.target.value)} className="erp-input" /></FormField>
                    </div>
                    <div className="flex justify-end pt-2">
                        <Button type="submit" icon={Save} loading={processing}>Save Settings</Button>
                    </div>
                </form>
            </Card>
        </AdminLayout>
    );
}
