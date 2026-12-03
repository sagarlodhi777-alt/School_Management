import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Plus, Receipt, Search, Trash2, X } from 'lucide-react';
import AccountantLayout from '../../Layouts/AccountantLayout';
import Button from '../../Components/UI/Button';
import DataTable from '../../Components/UI/DataTable';
import EmptyState from '../../Components/UI/EmptyState';
import FormField from '../../Components/UI/FormField';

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
                    <Button variant="secondary" onClick={() => setCatOpen(true)}>
                        + Category
                    </Button>
                    <Button variant="emerald" icon={Plus} onClick={() => setExpenseOpen(true)}>
                        Add Expense
                    </Button>
                </div>
            }
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs">
                <div className="relative max-w-sm">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            router.get('/accountant/expenses', { search: e.target.value || undefined }, { preserveState: true, replace: true });
                        }}
                        placeholder="Search expenses..."
                        className="erp-input pl-10"
                    />
                </div>
            </div>

            <DataTable
                columns={[
                    { key: 'title', label: 'Title' },
                    { key: 'category', label: 'Category' },
                    { key: 'date', label: 'Date' },
                    { key: 'method', label: 'Method' },
                    { key: 'amount', label: 'Amount' },
                    { key: 'action', label: 'Action', className: 'text-right' },
                ]}
                isEmpty={expenses.data.length === 0}
                emptyState={
                    <EmptyState
                        icon={Receipt}
                        accent="emerald"
                        title="No expenses recorded yet"
                        description="Record operational expenses to track school spending."
                        action={<Button variant="emerald" icon={Plus} onClick={() => setExpenseOpen(true)}>Add Expense</Button>}
                    />
                }
                paginationLinks={expenses.links}
                paginationMeta={{ from: expenses.from, to: expenses.to, total: expenses.total }}
            >
                {expenses.data.map((exp) => (
                    <tr key={exp.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">{exp.title}</td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{exp.category?.name}</td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{exp.expense_date}</td>
                        <td className="px-4 py-3.5 capitalize text-slate-600 dark:text-slate-300">{exp.payment_method.replace('_', ' ')}</td>
                        <td className="px-4 py-3.5 font-bold text-rose-700 dark:text-rose-400 tabular-nums">${Number(exp.amount).toFixed(2)}</td>
                        <td className="px-4 py-3.5 text-right">
                            <button
                                type="button"
                                onClick={() => router.delete(`/accountant/expenses/${exp.id}`)}
                                className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-400 transition-colors"
                                title="Delete expense"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </td>
                    </tr>
                ))}
            </DataTable>

            {catOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setCatOpen(false)} />
                    <div className="relative z-10 w-full max-w-sm rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">New Expense Category</h3>
                            <button type="button" onClick={() => setCatOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-4 w-4" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); catForm.post('/accountant/expense-categories', { onSuccess: () => { catForm.reset(); setCatOpen(false); } }); }} className="mt-4 space-y-4">
                            <FormField label="Category Name" required error={catForm.errors.name}>
                                <input type="text" placeholder="Category Name" value={catForm.data.name} onChange={(e) => catForm.setData('name', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="Description">
                                <textarea rows={2} placeholder="Description" value={catForm.data.description} onChange={(e) => catForm.setData('description', e.target.value)} className="erp-input" />
                            </FormField>
                            <div className="flex justify-end gap-2 pt-2">
                                <Button variant="secondary" onClick={() => setCatOpen(false)}>Cancel</Button>
                                <Button type="submit" variant="emerald" loading={catForm.processing}>Save</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {expenseOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setExpenseOpen(false)} />
                    <div className="relative z-10 w-full max-w-md rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Record Expense</h3>
                            <button type="button" onClick={() => setExpenseOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-4 w-4" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); expenseForm.post('/accountant/expenses', { onSuccess: () => { expenseForm.reset(); setExpenseOpen(false); } }); }} className="mt-4 space-y-4">
                            <FormField label="Category" required error={expenseForm.errors.expense_category_id}>
                                <select value={expenseForm.data.expense_category_id} onChange={(e) => expenseForm.setData('expense_category_id', e.target.value)} className="erp-input">
                                    <option value="">Select Category</option>
                                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </FormField>
                            <FormField label="Expense Title" required error={expenseForm.errors.title}>
                                <input type="text" placeholder="Expense Title" value={expenseForm.data.title} onChange={(e) => expenseForm.setData('title', e.target.value)} className="erp-input" />
                            </FormField>
                            <div className="grid grid-cols-2 gap-3">
                                <FormField label="Amount" required error={expenseForm.errors.amount}>
                                    <input type="number" step="0.01" placeholder="Amount" value={expenseForm.data.amount} onChange={(e) => expenseForm.setData('amount', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Date" required error={expenseForm.errors.expense_date}>
                                    <input type="date" value={expenseForm.data.expense_date} onChange={(e) => expenseForm.setData('expense_date', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <Button variant="secondary" onClick={() => setExpenseOpen(false)}>Cancel</Button>
                                <Button type="submit" variant="emerald" loading={expenseForm.processing}>Save Expense</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AccountantLayout>
    );
}
