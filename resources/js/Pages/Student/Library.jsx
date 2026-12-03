import { router } from '@inertiajs/react';
import { BookOpen } from 'lucide-react';
import StudentLayout from '../../Layouts/StudentLayout';
import Button from '../../Components/UI/Button';
import Card, { CardHeader } from '../../Components/UI/Card';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function StudentLibrary({ membership, books = [], issues = [], fines = [] }) {
    return (
        <StudentLayout title="Library" subtitle="Browse available books, view your issued books, and reserve titles">
            {!membership ? (
                <Card padding="p-6" className="text-sm text-slate-500">
                    No active library membership linked to your student account yet.
                </Card>
            ) : (
                <div className="space-y-6">
                    <div className="grid lg:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader icon={BookOpen} title="My Issued Books" subtitle={`Membership: ${membership.membership_number}`} />
                            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                {issues.length === 0 ? (
                                    <p className="p-6 text-sm text-slate-500 text-center">No books issued.</p>
                                ) : (
                                    issues.map((i) => (
                                        <div key={i.id} className="px-5 py-3 flex justify-between text-sm">
                                            <div>
                                                <p className="font-semibold text-slate-900 dark:text-white">{i.book?.title}</p>
                                                <p className="text-xs text-slate-500">Due: {i.due_date}</p>
                                            </div>
                                            <StatusBadge status={i.status} />
                                        </div>
                                    ))
                                )}
                            </div>
                        </Card>

                        <Card>
                            <CardHeader icon={BookOpen} title="My Library Fines" />
                            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                {fines.length === 0 ? (
                                    <p className="p-6 text-sm text-slate-500 text-center">No fines on your account.</p>
                                ) : (
                                    fines.map((f) => (
                                        <div key={f.id} className="px-5 py-3 flex justify-between text-sm">
                                            <span>{f.issue?.book?.title || f.fine_type} — ${Number(f.outstanding_amount).toFixed(2)}</span>
                                            <StatusBadge status={f.status} />
                                        </div>
                                    ))
                                )}
                            </div>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader icon={BookOpen} title="Available Catalog" subtitle="Reserve books for pickup" />
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {books.map((b) => (
                                <div key={b.id} className="px-5 py-3.5 flex items-center justify-between text-sm">
                                    <div>
                                        <p className="font-semibold text-slate-900 dark:text-white">{b.title}</p>
                                        <p className="text-xs text-slate-500">{b.author?.name || '—'} · {b.available_copies_count} available</p>
                                    </div>
                                    <Button size="sm" variant="gold" onClick={() => router.post(`/student/library/books/${b.id}/reserve`)}>
                                        Reserve
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            )}
        </StudentLayout>
    );
}
