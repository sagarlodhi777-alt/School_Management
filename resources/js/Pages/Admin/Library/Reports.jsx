import { useState } from 'react';
import { router } from '@inertiajs/react';
import { AlertTriangle, BarChart3, Download, Printer } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import Card, { CardHeader } from '../../../Components/UI/Card';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function LibraryReports({ books = [], overdueIssues = [], lostDamaged = [], categories = [], filters }) {
    const [catId, setCatId] = useState(filters?.category_id || '');

    return (
        <AdminLayout
            title="Library Reports"
            subtitle="Complete book inventory, overdue loans, lost/damaged copies, and CSV/PDF export"
            actions={
                <div className="flex items-center gap-2 print:hidden">
                    <a href="/admin/library/reports/export-csv" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold">
                        <Download className="h-3.5 w-3.5" />
                        <span>Export CSV</span>
                    </a>
                    <Button size="sm" icon={Printer} onClick={() => window.print()}>Print / PDF</Button>
                </div>
            }
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs print:hidden">
                <select
                    value={catId}
                    onChange={(e) => {
                        setCatId(e.target.value);
                        router.get('/admin/library/reports', { category_id: e.target.value || undefined }, { preserveState: true, replace: true });
                    }}
                    className="erp-input w-full sm:w-56"
                >
                    <option value="">All Categories</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>

            <DataTable
                columns={[
                    { key: 'title', label: 'Book Title' },
                    { key: 'code', label: 'Code / ISBN' },
                    { key: 'category', label: 'Category' },
                    { key: 'copies', label: 'Available / Total' },
                ]}
                isEmpty={books.length === 0}
                emptyState={<EmptyState icon={BarChart3} title="No books found" description="Add books to view inventory reports." />}
            >
                {books.map((b) => (
                    <tr key={b.id}>
                        <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{b.title}</td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">{b.book_code}</td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{b.category?.name || '—'}</td>
                        <td className="px-4 py-3 font-semibold tabular-nums">{b.available_copies_count} / {b.copies_count}</td>
                    </tr>
                ))}
            </DataTable>

            <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader icon={AlertTriangle} title={`Overdue Books (${overdueIssues.length})`} />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {overdueIssues.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 text-center">No overdue books.</p>
                        ) : (
                            overdueIssues.map((iss) => (
                                <div key={iss.id} className="px-5 py-3 flex justify-between text-sm">
                                    <span>{iss.book?.title} ({iss.copy?.accession_number})</span>
                                    <span className="font-mono text-xs text-rose-600">Due {iss.due_date}</span>
                                </div>
                            ))
                        )}
                    </div>
                </Card>

                <Card>
                    <CardHeader icon={AlertTriangle} title={`Lost / Damaged Copies (${lostDamaged.length})`} />
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {lostDamaged.length === 0 ? (
                            <p className="p-6 text-sm text-slate-500 text-center">No lost or damaged copies.</p>
                        ) : (
                            lostDamaged.map((c) => (
                                <div key={c.id} className="px-5 py-3 flex justify-between text-sm">
                                    <span>{c.book?.title} ({c.accession_number})</span>
                                    <StatusBadge status={c.condition} />
                                </div>
                            ))
                        )}
                    </div>
                </Card>
            </div>
        </AdminLayout>
    );
}
