import { BookOpen } from 'lucide-react';
import ParentLayout from '../../Layouts/ParentLayout';
import ChildSwitcher from '../../Components/Parent/ChildSwitcher';
import Card, { CardHeader } from '../../Components/UI/Card';
import EmptyState from '../../Components/UI/EmptyState';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function ParentLibrary({ children = [], activeChild, membership, issues = [], fines = [] }) {
    return (
        <ParentLayout title="Library Overview" subtitle={activeChild ? `Borrowed books and fines for ${activeChild.name}` : 'Library details'}>
            <ChildSwitcher childrenList={children} activeChild={activeChild} baseUrl="/parent/library" />

            {!membership ? (
                <Card>
                    <EmptyState icon={BookOpen} accent="gold" title="No library membership" description="This student does not have an active library membership." />
                </Card>
            ) : (
                <div className="grid lg:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader icon={BookOpen} title="Issued Books" subtitle={`Membership: ${membership.membership_number}`} />
                        <div className="divide-y divide-stone-100 dark:divide-slate-800">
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
                        <CardHeader icon={BookOpen} title="Library Fines" />
                        <div className="divide-y divide-stone-100 dark:divide-slate-800">
                            {fines.length === 0 ? (
                                <p className="p-6 text-sm text-slate-500 text-center">No fines recorded.</p>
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
            )}
        </ParentLayout>
    );
}
