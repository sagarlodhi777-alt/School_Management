import { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { BookOpen, Eye, Plus, X } from 'lucide-react';
import TeacherLayout from '../../../Layouts/TeacherLayout';
import Pagination from '../../../Components/UI/Pagination';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function TeacherHomeworkIndex({ homeworks, assignments }) {
    const [createOpen, setCreateOpen] = useState(false);

    const first = assignments[0];

    const { data, setData, post, processing, errors, reset } = useForm({
        academic_year_id: first?.academic_year_id || '',
        school_class_id: first?.school_class_id || '',
        section_id: first?.section_id || '',
        subject_id: first?.subject_id || '',
        title: '',
        description: '',
        assigned_date: new Date().toISOString().slice(0, 10),
        submission_date: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
        attachment: null,
        status: 'published',
    });

    const handleAssignmentChange = (idx) => {
        const item = assignments[idx];
        if (!item) return;
        setData({
            ...data,
            academic_year_id: item.academic_year_id,
            school_class_id: item.school_class_id,
            section_id: item.section_id,
            subject_id: item.subject_id,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/teacher/homework', {
            forceFormData: true,
            onSuccess: () => {
                reset('title', 'description', 'attachment');
                setCreateOpen(false);
            },
        });
    };

    return (
        <TeacherLayout
            title="Homework Management"
            subtitle="Create assignments and review student submissions"
            actions={
                assignments.length > 0 && (
                    <button type="button" onClick={() => setCreateOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-[#2e1065] px-4 py-2.5 text-xs font-semibold text-white hover:bg-purple-900">
                        <Plus className="h-4 w-4" />
                        <span>Assign Homework</span>
                    </button>
                )
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3.5">Title</th>
                                <th className="px-5 py-3.5">Class & Subject</th>
                                <th className="px-5 py-3.5">Due Date</th>
                                <th className="px-5 py-3.5">Submissions</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Review</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {homeworks.data.length === 0 ? (
                                <tr><td colSpan={6} className="px-5 py-12 text-center text-slate-500"><BookOpen className="mx-auto h-8 w-8 text-slate-300 mb-2" />No homework assigned yet.</td></tr>
                            ) : (
                                homeworks.data.map((hw) => (
                                    <tr key={hw.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-3.5 font-semibold text-slate-900">{hw.title}</td>
                                        <td className="px-5 py-3.5 text-slate-600">
                                            {hw.school_class?.name} ({hw.section?.name}) · {hw.subject?.name}
                                        </td>
                                        <td className="px-5 py-3.5 text-slate-600">{hw.submission_date}</td>
                                        <td className="px-5 py-3.5 font-semibold text-purple-700">{hw.submissions_count}</td>
                                        <td className="px-5 py-3.5"><StatusBadge status={hw.status} /></td>
                                        <td className="px-5 py-3.5 text-right">
                                            <Link href={`/teacher/homework/${hw.id}`} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                                                <Eye className="h-3.5 w-3.5" />
                                                <span>Submissions</span>
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <Pagination links={homeworks.links} meta={homeworks} />
            </div>

            {createOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setCreateOpen(false)} />
                    <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                            <h3 className="text-base font-bold text-slate-900">Create Homework</h3>
                            <button type="button" onClick={() => setCreateOpen(false)}><X className="h-5 w-5 text-slate-400" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Class & Subject</label>
                                <select onChange={(e) => handleAssignmentChange(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    {assignments.map((a, idx) => (
                                        <option key={a.id} value={idx}>
                                            {a.school_class?.name} - {a.section?.name} · {a.subject?.name} ({a.academic_year?.name})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
                                <input type="text" value={data.title} onChange={(e) => setData('title', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Instructions / Description</label>
                                <textarea rows={3} value={data.description} onChange={(e) => setData('description', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                {errors.description && <p className="mt-1 text-xs text-rose-600">{errors.description}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Date</label>
                                    <input type="date" value={data.assigned_date} onChange={(e) => setData('assigned_date', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Submission Date</label>
                                    <input type="date" value={data.submission_date} onChange={(e) => setData('submission_date', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                    {errors.submission_date && <p className="mt-1 text-xs text-rose-600">{errors.submission_date}</p>}
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Attachment (optional)</label>
                                <input type="file" onChange={(e) => setData('attachment', e.target.files[0])} className="w-full text-xs text-slate-600" />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setCreateOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
                                <button type="submit" disabled={processing} className="rounded-xl bg-[#2e1065] px-4 py-2 text-xs font-semibold text-white">Publish Homework</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </TeacherLayout>
    );
}

