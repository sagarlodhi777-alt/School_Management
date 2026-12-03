import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { Link2, Plus, Search, Unlink, UserCheck, Users } from 'lucide-react';

export default function AdminParents({ parents, students, filters }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [showCreate, setShowCreate] = useState(false);
    const [linkingParentId, setLinkingParentId] = useState(null);
    const [linkForm, setLinkForm] = useState({ student_id: '', relation: 'father' });

    const { data, setData, post, processing, reset, errors } = useForm({
        name: '',
        email: '',
        password: '',
        phone: '',
        occupation: '',
        student_id: '',
        relation: 'father',
    });

    const rows = parents?.data || [];

    const handleSearch = (e) => {
        e.preventDefault();
        router.get('/admin/parents', search.trim() ? { search: search.trim() } : {}, {
            preserveState: true,
        });
    };

    const handleCreate = (e) => {
        e.preventDefault();
        post('/admin/parents', {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setShowCreate(false);
            },
        });
    };

    const handleLinkStudent = (e, parentId) => {
        e.preventDefault();
        if (!linkForm.student_id) return;
        router.post(`/admin/parents/${parentId}/link-student`, linkForm, {
            preserveScroll: true,
            onSuccess: () => {
                setLinkingParentId(null);
                setLinkForm({ student_id: '', relation: 'father' });
            },
        });
    };

    return (
        <AdminLayout title="Parents & Guardians">
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Parents &amp; Guardians</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Create parent portal accounts and link them to enrolled students.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowCreate((prev) => !prev)}
                        className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                    >
                        <Plus className="h-4 w-4" />
                        {showCreate ? 'Close Form' : 'Add Parent Account'}
                    </button>
                </div>

                {showCreate && (
                    <form
                        onSubmit={handleCreate}
                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
                    >
                        <h2 className="text-base font-bold text-slate-900">Create New Parent</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Full Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                                />
                                {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                                />
                                {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Password *
                                </label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                                />
                                {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Phone
                                </label>
                                <input
                                    type="text"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Link Student (Optional)
                                </label>
                                <select
                                    value={data.student_id}
                                    onChange={(e) => setData('student_id', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                                >
                                    <option value="">-- Select Student --</option>
                                    {students.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.name} ({s.admission_no})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Relation
                                </label>
                                <select
                                    value={data.relation}
                                    onChange={(e) => setData('relation', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                                >
                                    <option value="father">Father</option>
                                    <option value="mother">Mother</option>
                                    <option value="guardian">Guardian</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
                            >
                                {processing ? 'Saving...' : 'Create Parent Account'}
                            </button>
                        </div>
                    </form>
                )}

                <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search parent by name, email, or phone..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm"
                        />
                    </div>
                    <button
                        type="submit"
                        className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                    >
                        Search
                    </button>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                    {rows.length === 0 ? (
                        <div className="p-12 text-center">
                            <Users className="mx-auto h-10 w-10 text-slate-300" />
                            <p className="mt-3 text-sm font-semibold text-slate-700">
                                No parent accounts found
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {rows.map((parent) => (
                                <div key={parent.id} className="p-5 sm:p-6 space-y-3">
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-2.5">
                                                <h3 className="text-base font-bold text-slate-900">
                                                    {parent.name}
                                                </h3>
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                        parent.status === 'active'
                                                            ? 'bg-emerald-50 text-emerald-700'
                                                            : 'bg-slate-100 text-slate-600'
                                                    }`}
                                                >
                                                    {parent.status}
                                                </span>
                                            </div>
                                            <p className="mt-0.5 text-xs text-slate-500">
                                                {parent.email}
                                                {parent.phone ? ` • ${parent.phone}` : ''}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setLinkingParentId(
                                                        linkingParentId === parent.id ? null : parent.id
                                                    )
                                                }
                                                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                                            >
                                                <Link2 className="h-3.5 w-3.5" />
                                                Link Student
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    router.post(`/admin/parents/${parent.id}/toggle-status`, {}, { preserveScroll: true })
                                                }
                                                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                                            >
                                                <UserCheck className="h-3.5 w-3.5" />
                                                Toggle Status
                                            </button>
                                        </div>
                                    </div>

                                    {parent.children?.length > 0 && (
                                        <div className="flex flex-wrap gap-2">
                                            {parent.children.map((child) => (
                                                <span
                                                    key={child.id}
                                                    className="inline-flex items-center gap-2 rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1 text-xs text-slate-700"
                                                >
                                                    <span>
                                                        {child.name} ({child.admission_no}) —{' '}
                                                        <span className="capitalize text-slate-500">
                                                            {child.pivot?.relation || 'guardian'}
                                                        </span>
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            router.delete(
                                                                `/admin/parents/${parent.id}/unlink-student/${child.id}`,
                                                                { preserveScroll: true }
                                                            )
                                                        }
                                                        title="Unlink student"
                                                        className="text-rose-500 hover:text-rose-700 cursor-pointer"
                                                    >
                                                        <Unlink className="h-3 w-3" />
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    {linkingParentId === parent.id && (
                                        <form
                                            onSubmit={(e) => handleLinkStudent(e, parent.id)}
                                            className="flex flex-wrap items-center gap-2 pt-2"
                                        >
                                            <select
                                                required
                                                value={linkForm.student_id}
                                                onChange={(e) =>
                                                    setLinkForm((prev) => ({
                                                        ...prev,
                                                        student_id: e.target.value,
                                                    }))
                                                }
                                                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
                                            >
                                                <option value="">-- Select Student --</option>
                                                {students.map((s) => (
                                                    <option key={s.id} value={s.id}>
                                                        {s.name} ({s.admission_no})
                                                    </option>
                                                ))}
                                            </select>
                                            <select
                                                value={linkForm.relation}
                                                onChange={(e) =>
                                                    setLinkForm((prev) => ({
                                                        ...prev,
                                                        relation: e.target.value,
                                                    }))
                                                }
                                                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
                                            >
                                                <option value="father">Father</option>
                                                <option value="mother">Mother</option>
                                                <option value="guardian">Guardian</option>
                                            </select>
                                            <button
                                                type="submit"
                                                className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                                            >
                                                Save Link
                                            </button>
                                        </form>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}

