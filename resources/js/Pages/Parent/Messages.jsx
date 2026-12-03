import { useForm } from '@inertiajs/react';
import { Mail, MessageSquare, Send, UserCheck } from 'lucide-react';
import ParentLayout from '../../Layouts/ParentLayout';
import ChildSwitcher from '../../Components/Parent/ChildSwitcher';
import Button from '../../Components/UI/Button';
import Card, { CardHeader } from '../../Components/UI/Card';
import EmptyState from '../../Components/UI/EmptyState';
import FormField from '../../Components/UI/FormField';
import Pagination from '../../Components/UI/Pagination';
import StatusBadge from '../../Components/UI/StatusBadge';

export default function ParentMessages({ children = [], activeChild, classTeacher, subjectTeachers = [], messages }) {
    const authorizedTeachers = [];
    if (classTeacher?.teacher) {
        authorizedTeachers.push({
            id: classTeacher.teacher.id,
            label: `${classTeacher.teacher.name} (Class Teacher)`,
            teacher: classTeacher.teacher,
        });
    }
    for (const item of subjectTeachers) {
        if (item.teacher && !authorizedTeachers.some((t) => t.id === item.teacher.id)) {
            authorizedTeachers.push({
                id: item.teacher.id,
                label: `${item.teacher.name} (${item.subject?.name || 'Subject Teacher'})`,
                teacher: item.teacher,
            });
        }
    }

    const { data, setData, post, processing, errors, reset } = useForm({
        student_id: activeChild?.id || '',
        teacher_id: authorizedTeachers[0]?.id || '',
        subject: '',
        message: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/parent/messages', {
            onSuccess: () => reset('subject', 'message'),
        });
    };

    return (
        <ParentLayout
            title="Teacher Communication"
            subtitle={activeChild ? `Contact authorized teachers for ${activeChild.name}` : 'Controlled teacher communication'}
        >
            <ChildSwitcher childrenList={children} activeChild={activeChild} baseUrl="/parent/messages" />

            <div className="grid lg:grid-cols-12 gap-6">
                <Card padding="p-6" className="lg:col-span-5 space-y-5">
                    <CardHeader
                        icon={UserCheck}
                        iconClassName="bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900"
                        title="Authorized Faculty"
                        subtitle="Class & subject teachers for your child"
                    />

                    {authorizedTeachers.length === 0 ? (
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            No teachers are currently assigned to this student&apos;s class.
                        </p>
                    ) : (
                        <>
                            <div className="space-y-2.5">
                                {authorizedTeachers.map((item) => (
                                    <div key={item.id} className="rounded-xl border border-stone-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3 text-xs">
                                        <p className="font-bold text-slate-900 dark:text-white">{item.label}</p>
                                        <p className="mt-1 flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                            <Mail className="h-3.5 w-3.5" />
                                            <span>{item.teacher.email}</span>
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <form onSubmit={handleSubmit} className="pt-4 border-t border-stone-100 dark:border-slate-800 space-y-4">
                                <FormField label="Select Teacher" required error={errors.teacher_id}>
                                    <select value={data.teacher_id} onChange={(e) => setData('teacher_id', e.target.value)} className="erp-input">
                                        {authorizedTeachers.map((t) => (
                                            <option key={t.id} value={t.id}>{t.label}</option>
                                        ))}
                                    </select>
                                </FormField>
                                <FormField label="Subject" required error={errors.subject}>
                                    <input type="text" value={data.subject} onChange={(e) => setData('subject', e.target.value)} placeholder="e.g. Progress inquiry" className="erp-input" />
                                </FormField>
                                <FormField label="Message" required error={errors.message}>
                                    <textarea rows={3} value={data.message} onChange={(e) => setData('message', e.target.value)} placeholder="Write your message..." className="erp-input" />
                                </FormField>
                                <Button type="submit" variant="gold" icon={Send} loading={processing} className="w-full justify-center">
                                    Send Message
                                </Button>
                            </form>
                        </>
                    )}
                </Card>

                <Card className="lg:col-span-7">
                    <div className="p-5 border-b border-stone-100 dark:border-slate-800">
                        <CardHeader
                            icon={MessageSquare}
                            iconClassName="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900"
                            title="Communication History"
                            subtitle="Your messages and teacher responses"
                        />
                    </div>
                    {messages.data.length === 0 ? (
                        <EmptyState
                            icon={MessageSquare}
                            accent="gold"
                            title="No messages yet"
                            description="Send a message to your child's class or subject teacher."
                        />
                    ) : (
                        <div className="divide-y divide-stone-100 dark:divide-slate-800">
                            {messages.data.map((msg) => (
                                <div key={msg.id} className="p-5 space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="font-bold text-slate-900 dark:text-white">{msg.subject}</p>
                                        <StatusBadge status={msg.status} />
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        To: {msg.teacher?.name} · Student: {msg.student?.name}
                                    </p>
                                    <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line">{msg.message}</p>
                                    {msg.reply && (
                                        <div className="mt-2 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50 p-3 text-xs text-slate-800 dark:text-slate-200">
                                            <span className="font-bold text-amber-800 dark:text-amber-300">Teacher Reply: </span>
                                            {msg.reply}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                    <Pagination links={messages.links} meta={messages} />
                </Card>
            </div>
        </ParentLayout>
    );
}
