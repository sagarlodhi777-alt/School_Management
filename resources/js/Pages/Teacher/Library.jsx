import { router } from '@inertiajs/react';
import { BookOpen } from 'lucide-react';
import TeacherLayout from '../../Layouts/TeacherLayout';
import Button from '../../Components/UI/Button';
import Card, { CardHeader } from '../../Components/UI/Card';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function TeacherLibrary({ membership, books = [], issues = [], fines = [] }) {
    return (
        <TeacherLayout title="Library" subtitle="Browse available books, view your borrowing history, and reserve titles">
            {!membership ? (
                <Card padding="p-6" className="text-sm text-slate-500">
                    No active library membership linked to your account yet.
                </Card>
            ) : (
                <div className="space-y-6">
                    <Card>
                        <CardHeader icon={BookOpen} title="My Issued Books" subtitle={`Membership: ${membership.membership_number}`} />
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {issues.length === 0 ? (
                                <p className="p-6 text-sm text-slate-500 text-center">No books issued.</p>
                            ) : (
                                issues.map((i) => (
                                    <div key={i.id} className="px-5 py-3 flex justify-between text-sm">
                                        <span>{i.book?.title} (Due: {i.due_date})</span>
                                        <StatusBadge status={i.status} />
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>

                    <Card>
                        <CardHeader icon={BookOpen} title="Catalog" />
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {books.map((b) => (
                                <div key={b.id} className="px-5 py-3.5 flex items-center justify-between text-sm">
                                    <span>{b.title} ({b.available_copies_count} available)</span>
                                    <Button size="sm" variant="violet" onClick={() => router.post(`/teacher/library/books/${b.id}/reserve`)}>Reserve</Button>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            )}
        </TeacherLayout>
    );
}
