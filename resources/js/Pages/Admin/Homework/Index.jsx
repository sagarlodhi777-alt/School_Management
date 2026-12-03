import { useState } from 'react';
import { router } from '@inertiajs/react';
import { BookOpen, Download, Search } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function AdminHomeworkIndex({ homeworks, classes = [], filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [classId, setClassId] = useState(filters.school_class_id || '');

    const applyFilters = (nextSearch = search, nextClass = classId) => {
        router.get('/admin/homework', {
            search: nextSearch || undefined,
            school_class_id: nextClass || undefined,
        }, { preserveState: true, replace: true });
    };

    return (
        <AdminLayout title="Homework Monitor" subtitle="Oversee class-wise homework activity and student submissions">
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); applyFilters(e.target.value, classId); }}
                        placeholder="Search homework title..."
                        className="erp-input pl-10"
                    />
                </div>
                <select
                    value={classId}
                    onChange={(e) => { setClassId(e.target.value); applyFilters(search, e.target.value); }}
                    className="erp-input w-full sm:w-52"
                >
                    <option value="">All Classes</option>
                    {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>

            <DataTable
                columns={[
                    { key: 'title', label: 'Title' },
                    { key: 'class', label: 'Class & Subject' },
                    { key: 'teacher', label: 'Teacher' },
                    { key: 'due', label: 'Due Date' },
                    { key: 'subs', label: 'Submissions' },
                    { key: 'status', label: 'Status' },
                    { key: 'file', label: 'File', className: 'text-right' },
                ]}
                isEmpty={homeworks.data.length === 0}
                emptyState={
                    <EmptyState
                        icon={BookOpen}
                        title="No homework records found."
                        description="Published homework assignments from teachers will appear here."
                    />
                }
                paginationLinks={homeworks.links}
                paginationMeta={homeworks}
            >
                {homeworks.data.map((hw) => (
                    <tr key={hw.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">{hw.title}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                            {hw.school_class?.name} ({hw.section?.name}) · {hw.subject?.name}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{hw.teacher?.name || '—'}</td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">{hw.submission_date}</td>
                        <td className="px-5 py-3.5 font-bold text-blue-700 dark:text-blue-400 tabular-nums">{hw.submissions_count}</td>
                        <td className="px-5 py-3.5"><StatusBadge status={hw.status} /></td>
                        <td className="px-5 py-3.5 text-right">
                            {hw.attachment_path ? (
                                <a
                                    href={`/admin/homework/${hw.id}/attachment`}
                                    className="inline-flex items-center gap-1 rounded-lg border border-blue-200 dark:border-blue-500/30 bg-blue-50/70 dark:bg-blue-500/10 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100 transition-colors"
                                >
                                    <Download className="h-3.5 w-3.5" />
                                </a>
                            ) : '—'}
                        </td>
                    </tr>
                ))}
            </DataTable>
        </AdminLayout>
    );
}
