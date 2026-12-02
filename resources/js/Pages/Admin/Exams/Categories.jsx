import { router, useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function ExamCategories({ categories, grades }) {
    const catForm = useForm({ name: '', code: '', description: '', status: 'active' });
    const gradeForm = useForm({ name: '', min_percentage: '', max_percentage: '', grade_point: '', remarks: '', status: 'active' });

    return (
        <AdminLayout title="Exam Categories & Grade Scales" subtitle="Configure examination types and percentage-to-grade rules">
            <div className="grid lg:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
                    <h2 className="text-base font-bold text-slate-900">Exam Categories</h2>
                    <form onSubmit={(e) => { e.preventDefault(); catForm.post('/admin/exams/categories', { onSuccess: () => catForm.reset() }); }} className="grid grid-cols-3 gap-2">
                        <input type="text" placeholder="Name (e.g. Mid-Term)" value={catForm.data.name} onChange={(e) => catForm.setData('name', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                        <input type="text" placeholder="Code (MID)" value={catForm.data.code} onChange={(e) => catForm.setData('code', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                        <button type="submit" disabled={catForm.processing} className="rounded-xl bg-[#0b1736] px-3 py-2 text-xs font-semibold text-white">Add Category</button>
                    </form>
                    <div className="divide-y divide-slate-100">
                        {categories.map((c) => (
                            <div key={c.id} className="py-2.5 flex items-center justify-between text-sm">
                                <div>
                                    <span className="font-semibold text-slate-900">{c.name}</span>{' '}
                                    <span className="font-mono text-xs text-slate-400">({c.code})</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <StatusBadge status={c.status} />
                                    <button type="button" onClick={() => router.delete(`/admin/exams/categories/${c.id}`)} className="text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
                    <h2 className="text-base font-bold text-slate-900">Grade Scales</h2>
                    <form onSubmit={(e) => { e.preventDefault(); gradeForm.post('/admin/exams/grades', { onSuccess: () => gradeForm.reset() }); }} className="grid grid-cols-4 gap-2">
                        <input type="text" placeholder="Grade (A+)" value={gradeForm.data.name} onChange={(e) => gradeForm.setData('name', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                        <input type="number" step="0.01" placeholder="Min %" value={gradeForm.data.min_percentage} onChange={(e) => gradeForm.setData('min_percentage', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                        <input type="number" step="0.01" placeholder="Max %" value={gradeForm.data.max_percentage} onChange={(e) => gradeForm.setData('max_percentage', e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                        <button type="submit" disabled={gradeForm.processing} className="rounded-xl bg-[#0b1736] px-3 py-2 text-xs font-semibold text-white">Add Grade</button>
                    </form>
                    <div className="divide-y divide-slate-100">
                        {grades.map((g) => (
                            <div key={g.id} className="py-2.5 flex items-center justify-between text-sm">
                                <div>
                                    <span className="font-bold text-slate-900">{g.name}</span>{' '}
                                    <span className="text-xs text-slate-500">({g.min_percentage}% – {g.max_percentage}%)</span>
                                </div>
                                <button type="button" onClick={() => router.delete(`/admin/exams/grades/${g.id}`)} className="text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}

