import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Download, Search } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Pagination from '../../../Components/UI/Pagination';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function AdminHomeworkIndex({ homeworks, classes, filters }) {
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
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-wrap items-center gap-3">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => { setSearch(e.target.value); applyFilters(e.target.value, classId); }}
                            placeholder="Search homework title..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm"
                        />
                    </div>
                    <select value={classId} onChange={(e) => { setClassId(e.target.value); applyFilters(search, e.target.value); }} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                        <option value="">All Classes</option>
                        {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3.5">Title</th>
                                <th className="px-5 py-3.5">Class & Subject</th>
                                <th className="px-5 py-3.5">Teacher</th>
                                <th className="px-5 py-3.5">Due Date</th>
                                <th className="px-5 py-3.5">Submissions</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">File</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {homeworks.data.length === 0 ? (
                                <tr><td colSpan={7} className="px-5 py-10 text-center text-slate-500">No homework records found.</td></tr>
                            ) : (
                                homeworks.data.map((hw) => (
                                    <tr key={hw.id}>
                                        <td className="px-5 py-3 font-semibold text-slate-900">{hw.title}</td>
                                        <td className="px-5 py-3 text-slate-600">{hw.school_class?.name} ({hw.section?.name}) · {hw.subject?.name}</td>
                                        <td className="px-5 py-3 text-slate-600">{hw.teacher?.name || '—'}</td>
                                        <td className="px-5 py-3 text-slate-600">{hw.submission_date}</td>
                                        <td className="px-5 py-3 font-semibold text-blue-700">{hw.submissions_count}</td>
                                        <td className="px-5 py-3"><StatusBadge status={hw.status} /></td>
                                        <td className="px-5 py-3 text-right">
                                            {hw.attachment_path ? (
                                                <a href={`/admin/homework/${hw.id}/attachment`} className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                                                    <Download className="h-3.5 w-3.5" />
                                                </a>
                                            ) : '—'}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <Pagination links={homeworks.links} meta={homeworks} />
            </div>
        </AdminLayout>
    );
}

