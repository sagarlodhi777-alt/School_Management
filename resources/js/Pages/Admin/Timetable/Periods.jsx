import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Clock, Coffee, Edit2, Plus, Trash2, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import ConfirmModal from '../../../Components/UI/ConfirmModal';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function Periods({ periods }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteItem, setDeleteItem] = useState(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        start_time: '09:00',
        end_time: '09:45',
        is_break: false,
        sort_order: (periods.length || 0) + 1,
        status: 'active',
    });

    const openCreate = () => {
        setEditingItem(null);
        reset();
        setData({ name: '', start_time: '09:00', end_time: '09:45', is_break: false, sort_order: periods.length + 1, status: 'active' });
        clearErrors();
        setModalOpen(true);
    };

    const openEdit = (item) => {
        setEditingItem(item);
        clearErrors();
        setData({
            name: item.name,
            start_time: item.start_time.slice(0, 5),
            end_time: item.end_time.slice(0, 5),
            is_break: Boolean(item.is_break),
            sort_order: item.sort_order,
            status: item.status,
        });
        setModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingItem) {
            put(`/admin/timetables/periods/${editingItem.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/admin/timetables/periods', { onSuccess: () => { reset(); setModalOpen(false); } });
        }
    };

    return (
        <AdminLayout
            title="Periods & Breaks"
            subtitle="Configure daily bell schedule, lecture periods, and recess breaks"
            actions={
                <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 rounded-xl bg-[#0b1736] px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-900">
                    <Plus className="h-4 w-4" />
                    <span>Add Period</span>
                </button>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3.5">Order</th>
                                <th className="px-5 py-3.5">Period Name</th>
                                <th className="px-5 py-3.5">Time</th>
                                <th className="px-5 py-3.5">Type</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {periods.length === 0 ? (
                                <tr><td colSpan={6} className="px-5 py-12 text-center text-slate-500"><Clock className="mx-auto h-8 w-8 text-slate-300 mb-2" />No periods added yet.</td></tr>
                            ) : (
                                periods.map((p) => (
                                    <tr key={p.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-3.5 font-mono text-xs text-slate-600">#{p.sort_order}</td>
                                        <td className="px-5 py-3.5 font-semibold text-slate-900 flex items-center gap-2">
                                            {p.is_break && <Coffee className="h-4 w-4 text-amber-600" />}
                                            <span>{p.name}</span>
                                        </td>
                                        <td className="px-5 py-3.5 text-slate-600">{p.start_time.slice(0, 5)} – {p.end_time.slice(0, 5)}</td>
                                        <td className="px-5 py-3.5 text-xs">{p.is_break ? 'Break' : 'Lecture'}</td>
                                        <td className="px-5 py-3.5"><StatusBadge status={p.status} /></td>
                                        <td className="px-5 py-3.5 text-right">
                                            <div className="inline-flex items-center gap-1.5">
                                                <button type="button" onClick={() => openEdit(p)} className="rounded-lg border border-slate-200 p-1.5 text-slate-600"><Edit2 className="h-3.5 w-3.5" /></button>
                                                <button type="button" onClick={() => setDeleteItem(p)} className="rounded-lg border border-rose-200 p-1.5 text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setModalOpen(false)} />
                    <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                            <h3 className="text-base font-bold text-slate-900">{editingItem ? 'Edit Period' : 'Add Period'}</h3>
                            <button type="button" onClick={() => setModalOpen(false)}><X className="h-5 w-5 text-slate-400" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Period Name</label>
                                <input type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} placeholder="Period 1 / Lunch Break" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Start Time</label>
                                    <input type="time" value={data.start_time} onChange={(e) => setData('start_time', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">End Time</label>
                                    <input type="time" value={data.end_time} onChange={(e) => setData('end_time', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                    {errors.end_time && <p className="mt-1 text-xs text-rose-600">{errors.end_time}</p>}
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-3 items-center">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Order</label>
                                    <input type="number" value={data.sort_order} onChange={(e) => setData('sort_order', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                                    <select value={data.status} onChange={(e) => setData('status', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </div>
                                <label className="inline-flex items-center gap-2 pt-5 cursor-pointer">
                                    <input type="checkbox" checked={data.is_break} onChange={(e) => setData('is_break', e.target.checked)} className="h-4 w-4 rounded border-slate-300" />
                                    <span className="text-xs font-medium text-slate-700">Is Break</span>
                                </label>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
                                <button type="submit" disabled={processing} className="rounded-xl bg-[#0b1736] px-4 py-2 text-xs font-semibold text-white">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteItem)}
                title="Delete Period"
                message={`Delete "${deleteItem?.name}"?`}
                onConfirm={() => router.delete(`/admin/timetables/periods/${deleteItem.id}`, { onFinish: () => setDeleteItem(null) })}
                onClose={() => setDeleteItem(null)}
            />
        </AdminLayout>
    );
}

