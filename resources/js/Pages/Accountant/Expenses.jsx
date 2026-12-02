import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Plus, Receipt, Search, Trash2, X } from 'lucide-react';
import AccountantLayout from '../../Layouts/AccountantLayout';
import Pagination from '../../Components/UI/Pagination';

export default function Expenses({ expenses, categories, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [expenseOpen, setExpenseOpen] = useState(false);
    const [catOpen, setCatOpen] = useState(false);

    const expenseForm = useForm({
        expense_category_id: categories[0]?.id || '',
        title: '',
        amount: '',
        expense_date: new Date().toISOString().slice(0, 10),
        payment_method: 'cash',
        reference_no: '',
        description: '',
    });

    const catForm = useForm({
        name: '',
        description: '',
        status: 'active',
    });

    return (
        <AccountantLayout
            title="Expenses"
            subtitle="Record and categorize school operational expenses"
            actions={
                <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setCatOpen(true)} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                        + Category
                    </button>
                    <button type="button" onClick={() => setExpenseOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-[#042f2e] px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-900">
                        <Plus className="h-4 w-4" />
                        <span>Add Expense</span>
                    </button>
                </div>
            }
        >
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-200">
                    <div className="relative max-w-sm">
                        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                router.get('/accountant/expenses', { search: e.target.value || undefined }, { preserveState: true, replace: true });
                            }}
                            placeholder="Search expenses..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm"
                        />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3.5">Title</th>
                                <th className="px-5 py-3.5">Category</th>
                                <th className="px-5 py-3.5">Date</th>
                                <th className="px-5 py-3.5">Method</th>
                                <th className="px-5 py-3.5">Amount</th>
                                <th className="px-5 py-3.5 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {expenses.data.length === 0 ? (
                                <tr><td colSpan={6} className="px-5 py-12 text-center text-slate-500"><Receipt className="mx-auto h-8 w-8 text-slate-300 mb-2" />No expenses recorded yet.</td></tr>
                            ) : (
                                expenses.data.map((exp) => (
                                    <tr key={exp.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-3.5 font-semibold text-slate-900">{exp.title}</td>
                                        <td className="px-5 py-3.5 text-slate-600">{exp.category?.name}</td>
                                        <td className="px-5 py-3.5 text-slate-600">{exp.expense_date}</td>
                                        <td className="px-5 py-3.5 capitalize text-slate-600">{exp.payment_method.replace('_', ' ')}</td>
                                        <td className="px-5 py-3.5 font-bold text-rose-700">${Number(exp.amount).toFixed(2)}</td>
                                        <td className="px-5 py-3.5 text-right">
                                            <button type="button" onClick={() => router.delete(`/accountant/expenses/${exp.id}`)} className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50">
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <Pagination links={expenses.links} meta={expenses} />
            </div>

            {catOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setCatOpen(false)} />
                    <div className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <h3 className="text-base font-bold text-slate-900">New Expense Category</h3>
                            <button type="button" onClick={() => setCatOpen(false)}><X className="h-5 w-5 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); catForm.post('/accountant/expense-categories', { onSuccess: () => { catForm.reset(); setCatOpen(false); } }); }} className="mt-4 space-y-3">
                            <input type="text" placeholder="Category Name" value={catForm.data.name} onChange={(e) => catForm.setData('name', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            <textarea rows={2} placeholder="Description" value={catForm.data.description} onChange={(e) => catForm.setData('description', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setCatOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
                                <button type="submit" disabled={catForm.processing} className="rounded-xl bg-[#042f2e] px-4 py-2 text-xs font-semibold text-white">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {expenseOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setExpenseOpen(false)} />
                    <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <h3 className="text-base font-bold text-slate-900">Record Expense</h3>
                            <button type="button" onClick={() => setExpenseOpen(false)}><X className="h-5 w-5 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); expenseForm.post('/accountant/expenses', { onSuccess: () => { expenseForm.reset(); setExpenseOpen(false); } }); }} className="mt-4 space-y-3">
                            <select value={expenseForm.data.expense_category_id} onChange={(e) => expenseForm.setData('expense_category_id', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                                <option value="">Select Category</option>
                                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <input type="text" placeholder="Expense Title" value={expenseForm.data.title} onChange={(e) => expenseForm.setData('title', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            <div className="grid grid-cols-2 gap-3">
                                <input type="number" step="0.01" placeholder="Amount" value={expenseForm.data.amount} onChange={(e) => expenseForm.setData('amount', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                                <input type="date" value={expenseForm.data.expense_date} onChange={(e) => expenseForm.setData('expense_date', e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setExpenseOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
                                <button type="submit" disabled={expenseForm.processing} className="rounded-xl bg-[#042f2e] px-4 py-2 text-xs font-semibold text-white">Save Expense</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AccountantLayout>
    );
}

