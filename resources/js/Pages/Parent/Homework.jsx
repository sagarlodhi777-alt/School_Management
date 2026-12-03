import { BookOpen, Download } from 'lucide-react';
import ParentLayout from '../../Layouts/ParentLayout';
import ChildSwitcher from '../../Components/Parent/ChildSwitcher';
import Card from '../../Components/UI/Card';
import EmptyState from '../../Components/UI/EmptyState';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function ParentHomework({ children = [], activeChild, enrolled, homeworks = [] }) {
    return (
        <ParentLayout
            title="Homework & Assignments"
            subtitle={activeChild ? `Assignments and submission status for ${activeChild.name}` : 'Homework overview'}
        >
            <ChildSwitcher childrenList={children} activeChild={activeChild} baseUrl="/parent/homework" />

            {!enrolled ? (
                <Card>
                    <EmptyState
                        icon={BookOpen}
                        accent="gold"
                        title="Student not currently enrolled"
                        description="Homework assignments will appear once the student is enrolled in a class."
                    />
                </Card>
            ) : homeworks.length === 0 ? (
                <Card>
                    <EmptyState
                        icon={BookOpen}
                        accent="gold"
                        title="No homework assigned yet"
                        description="Published class assignments will appear here."
                    />
                </Card>
            ) : (
                <div className="space-y-4">
                    {homeworks.map((hw) => {
                        const submission = hw.submissions?.[0];
                        return (
                            <Card key={hw.id} padding="p-5 sm:p-6">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div className="space-y-1.5 max-w-2xl">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                                                {hw.subject?.name}
                                            </span>
                                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                                Teacher: {hw.teacher?.name || 'Faculty'}
                                            </span>
                                        </div>
                                        <h3 className="text-base font-bold text-slate-900 dark:text-white">{hw.title}</h3>
                                        <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line">{hw.description}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                                            Assigned: {hw.assigned_date} · <span className="font-semibold text-amber-700 dark:text-amber-400">Due: {hw.submission_date}</span>
                                        </p>
                                    </div>

                                    <div className="flex flex-col items-end gap-2">
                                        <StatusBadge status={submission ? submission.status : 'pending'} />
                                        {submission?.marks !== null && submission?.marks !== undefined && (
                                            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                                                Marks: {submission.marks}
                                            </span>
                                        )}
                                        {hw.attachment_path && (
                                            <a
                                                href={`/parent/homework/${hw.id}/attachment?student_id=${activeChild?.id}`}
                                                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                                            >
                                                <Download className="h-3.5 w-3.5" />
                                                <span>Attachment</span>
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}
        </ParentLayout>
    );
}
