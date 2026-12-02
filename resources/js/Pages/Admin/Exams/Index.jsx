import { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { Eye, Plus, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Pagination from '../../../Components/UI/Pagination';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function ExamsIndex({ examinations, academicYears, categories }) {
    const [open, setOpen] = useState(false);
    const defaultYearId = academicYears.find((y) => y.is_current)?.id || academicYears[0]?.id || '';

    const { data, setData, post, processing, errors, reset } = useForm({
        academic_year_id: defaultYearId,
        exam_category_id: categories[0]?.id || '',
        name: '',
        start_date: '',
        end_date: '',
        description: '',
        status: 'scheduled',
    });

    return (
        <AdminLayout
            title="Examinations"
            subtitle="Create examinations, manage schedules, approve marks, and publish results"
            actions={
                <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-[#0b1736] px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-900">
                    <Plus className="h-4 w-4" />
                    <span>Create Examination</span>
                </button>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3.5">Examination</th>
                                <th className="px-5 py-3.5">Category / Year</th>
                                <th className="px-5 py-3.5">Dates</th>
                                <th className="px-5 py-3.5">Schedules</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Manage</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {examinations.data.length === 0 ? (
                                <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-500">No examinations created yet.</td></tr>
                            ) : (
                                examinations.data.map((exam) => (
                                    <tr key={exam.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-3.5 font-semibold text-slate-900">{exam.name}</td>
                                        <td className="px-5 py-3.5 text-slate-600">{exam.category?.name} · {exam.academic_year?.name}</td>
                                        <td className="px-5 py-3.5 text-slate-600">{exam.start_date} – {exam.end_date}</td>
                                        <td className="px-5 py-3.5 text-slate-600">{exam.schedules_count}</td>
                                        <td className="px-5 py-3.5"><StatusBadge status={exam.status} /></td>
                                        <td className="px-5 py-3.5 text-right">
                                            <Link href={`/admin/exams/${exam.id}`} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                                                <Eye className="h-3.5 w-3.5" />
                                                <span>Schedules &amp; Results</span>
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <Pagination links={examinations.links} meta={examinations} />
            </div>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setOpen(false)} />
                    <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <h3 className="text-base font-bold text-slate-900">Create Examination</h3>
                            <button type="button" onClick={() => setOpen(false)}><X className="h-5 w-5 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); post('/admin/exams', { onSuccess: () => { reset(); setOpen(false); } }); }} className="mt-4 space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                                <select value={data.academic_year_id} onChange={(e) => setData('academic_year_id', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    {academicYears.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                                </select>
                                <select value={data.exam_category_id} onChange={(e) => setData('exam_category_id', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                    <option value="">Category</option>
                                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <input type="text" placeholder="Exam Name (e.g. Final Exam 2026)" value={data.name} onChange={(e) => setData('name', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            {errors.name && <p className="text-xs text-rose-600">{errors.name}</p>}
                            <div className="grid grid-cols-2 gap-3">
                                <input type="date" value={data.start_date} onChange={(e) => setData('start_date', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                <input type="date" value={data.end_date} onChange={(e) => setData('end_date', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
                                <button type="submit" disabled={processing} className="rounded-xl bg-[#0b1736] px-4 py-2 text-xs font-semibold text-white">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}

