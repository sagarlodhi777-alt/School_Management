import { router, useForm } from '@inertiajs/react';
import { Award, Plus, Scale, Trash2 } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import { Card, CardHeader } from '../../../Components/UI/Card';
import EmptyState from '../../../Components/UI/EmptyState';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function ExamCategories({ categories = [], grades = [] }) {
    const catForm = useForm({ name: '', code: '', description: '', status: 'active' });
    const gradeForm = useForm({ name: '', min_percentage: '', max_percentage: '', grade_point: '', remarks: '', status: 'active' });

    return (
        <AdminLayout title="Exam Categories & Grade Scales" subtitle="Configure examination types and percentage-to-grade rules">
            <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader icon={Award} title="Exam Categories" />
                    <div className="p-5 sm:p-6 space-y-5">
                        <form onSubmit={(e) => { e.preventDefault(); catForm.post('/admin/exams/categories', { onSuccess: () => catForm.reset() }); }} className="space-y-2">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                <input type="text" placeholder="Name (e.g. Mid-Term)" value={catForm.data.name} onChange={(e) => catForm.setData('name', e.target.value)} className="erp-input" />
                                <input type="text" placeholder="Code (MID)" value={catForm.data.code} onChange={(e) => catForm.setData('code', e.target.value)} className="erp-input" />
                                <Button type="submit" loading={catForm.processing} icon={Plus}>Add Category</Button>
                            </div>
                            {(catForm.errors.name || catForm.errors.code) && (
                                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{catForm.errors.name || catForm.errors.code}</p>
                            )}
                        </form>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {categories.length === 0 ? (
                                <EmptyState icon={Award} title="No exam categories yet." />
                            ) : (
                                categories.map((c) => (
                                    <div key={c.id} className="py-3 flex items-center justify-between text-sm">
                                        <div>
                                            <span className="font-semibold text-slate-900 dark:text-white">{c.name}</span>{' '}
                                            <span className="font-mono text-xs text-slate-400">({c.code})</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <StatusBadge status={c.status} />
                                            <button
                                                type="button"
                                                onClick={() => router.delete(`/admin/exams/categories/${c.id}`)}
                                                className="rounded-lg border border-rose-200 dark:border-rose-500/30 p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 cursor-pointer"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </Card>

                <Card>
                    <CardHeader icon={Scale} title="Grade Scales" />
                    <div className="p-5 sm:p-6 space-y-5">
                        <form onSubmit={(e) => { e.preventDefault(); gradeForm.post('/admin/exams/grades', { onSuccess: () => gradeForm.reset() }); }} className="space-y-2">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                <input type="text" placeholder="Grade (A+)" value={gradeForm.data.name} onChange={(e) => gradeForm.setData('name', e.target.value)} className="erp-input" />
                                <input type="number" step="0.01" placeholder="Min %" value={gradeForm.data.min_percentage} onChange={(e) => gradeForm.setData('min_percentage', e.target.value)} className="erp-input" />
                                <input type="number" step="0.01" placeholder="Max %" value={gradeForm.data.max_percentage} onChange={(e) => gradeForm.setData('max_percentage', e.target.value)} className="erp-input" />
                                <Button type="submit" loading={gradeForm.processing} icon={Plus}>Add Grade</Button>
                            </div>
                            {(gradeForm.errors.name || gradeForm.errors.min_percentage || gradeForm.errors.max_percentage) && (
                                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                                    {gradeForm.errors.name || gradeForm.errors.min_percentage || gradeForm.errors.max_percentage}
                                </p>
                            )}
                        </form>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {grades.length === 0 ? (
                                <EmptyState icon={Scale} title="No grade scales configured yet." />
                            ) : (
                                grades.map((g) => (
                                    <div key={g.id} className="py-3 flex items-center justify-between text-sm">
                                        <div>
                                            <span className="font-bold text-slate-900 dark:text-white">{g.name}</span>{' '}
                                            <span className="text-xs text-slate-500 dark:text-slate-400">({g.min_percentage}% – {g.max_percentage}%)</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => router.delete(`/admin/exams/grades/${g.id}`)}
                                            className="rounded-lg border border-rose-200 dark:border-rose-500/30 p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 cursor-pointer"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </Card>
            </div>
        </AdminLayout>
    );
}
