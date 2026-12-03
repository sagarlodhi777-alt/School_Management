import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Barcode, BookOpen, Layers, Plus, Search, Trash2, X } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/UI/Button';
import DataTable from '../../../Components/UI/DataTable';
import EmptyState from '../../../Components/UI/EmptyState';
import FormField from '../../../Components/UI/FormField';
import StatusBadge from '../../../Components/UI/StatusBadge';

export default function LibraryBooks({ books, categories = [], authors = [], publishers = [], filters }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [catFilter, setCatFilter] = useState(filters?.category_id || '');
    const [bookOpen, setBookOpen] = useState(false);
    const [copiesBook, setCopiesBook] = useState(null);
    const [metaOpen, setMetaOpen] = useState(false);

    const bookForm = useForm({
        title: '',
        isbn: '',
        book_code: '',
        author_id: authors[0]?.id || '',
        publisher_id: publishers[0]?.id || '',
        category_id: categories[0]?.id || '',
        language: 'English',
        shelf_number: '',
        rack_number: '',
        initial_copies: 1,
    });

    const copyForm = useForm({
        accession_number: '',
        shelf_location: '',
        purchase_price: 0,
        condition: 'good',
    });

    const catForm = useForm({ name: '', code: '' });
    const authorForm = useForm({ name: '', country: '' });
    const pubForm = useForm({ name: '', phone: '' });

    const applyFilters = (nextSearch = search, nextCat = catFilter) => {
        router.get('/admin/library/books', {
            search: nextSearch || undefined,
            category_id: nextCat || undefined,
        }, { preserveState: true, replace: true });
    };

    return (
        <AdminLayout
            title="Books & Physical Inventory"
            subtitle="Manage book titles, categories, authors, publishers, and barcoded physical copies"
            actions={
                <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" icon={Layers} onClick={() => setMetaOpen(true)}>Categories &amp; Authors</Button>
                    <Button icon={Plus} onClick={() => setBookOpen(true)}>Add Book</Button>
                </div>
            }
        >
            <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); applyFilters(e.target.value, catFilter); }}
                        placeholder="Search by title, ISBN, or book code..."
                        className="erp-input pl-10"
                    />
                </div>
                <select value={catFilter} onChange={(e) => { setCatFilter(e.target.value); applyFilters(search, e.target.value); }} className="erp-input w-full sm:w-48">
                    <option value="">All Categories</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>

            <DataTable
                columns={[
                    { key: 'book', label: 'Book Title' },
                    { key: 'code', label: 'Code / ISBN' },
                    { key: 'cat', label: 'Category / Author' },
                    { key: 'copies', label: 'Copies (Avail / Total)' },
                    { key: 'actions', label: 'Inventory', className: 'text-right' },
                ]}
                isEmpty={books.data.length === 0}
                emptyState={<EmptyState icon={BookOpen} title="No books in catalog" description="Add books to start tracking physical copies." action={<Button icon={Plus} onClick={() => setBookOpen(true)}>Add Book</Button>} />}
                paginationLinks={books.links}
                paginationMeta={{ from: books.from, to: books.to, total: books.total }}
            >
                {books.data.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3.5">
                            <p className="font-semibold text-slate-900 dark:text-white">{b.title}</p>
                            <p className="text-xs text-slate-500">{b.language} · Shelf {b.shelf_number || '—'}</p>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-700 dark:text-slate-300">
                            <div>{b.book_code}</div>
                            <div className="text-slate-400">{b.isbn || 'No ISBN'}</div>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                            <div className="font-semibold">{b.category?.name || '—'}</div>
                            <div>{b.author?.name || '—'}</div>
                        </td>
                        <td className="px-4 py-3.5 font-semibold tabular-nums text-slate-900 dark:text-white">
                            {b.available_copies_count} / {b.copies_count}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                                <Button size="sm" variant="secondary" icon={Barcode} onClick={() => setCopiesBook(b)}>
                                    Copies ({b.copies_count})
                                </Button>
                                <button type="button" onClick={() => router.delete(`/admin/library/books/${b.id}`)} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40">
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </td>
                    </tr>
                ))}
            </DataTable>

            {bookOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-xl rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Add Book to Catalog</h3>
                            <button type="button" onClick={() => setBookOpen(false)}><X className="h-4 w-4 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); bookForm.post('/admin/library/books', { onSuccess: () => { bookForm.reset(); setBookOpen(false); } }); }} className="mt-4 space-y-4">
                            <FormField label="Title" required error={bookForm.errors.title}>
                                <input type="text" value={bookForm.data.title} onChange={(e) => bookForm.setData('title', e.target.value)} className="erp-input" />
                            </FormField>
                            <div className="grid grid-cols-3 gap-3">
                                <FormField label="Book Code" required error={bookForm.errors.book_code}>
                                    <input type="text" value={bookForm.data.book_code} onChange={(e) => bookForm.setData('book_code', e.target.value)} placeholder="BK-001" className="erp-input" />
                                </FormField>
                                <FormField label="ISBN" error={bookForm.errors.isbn}>
                                    <input type="text" value={bookForm.data.isbn} onChange={(e) => bookForm.setData('isbn', e.target.value)} className="erp-input" />
                                </FormField>
                                <FormField label="Initial Copies" required>
                                    <input type="number" min="0" max="100" value={bookForm.data.initial_copies} onChange={(e) => bookForm.setData('initial_copies', e.target.value)} className="erp-input" />
                                </FormField>
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <FormField label="Category">
                                    <select value={bookForm.data.category_id} onChange={(e) => bookForm.setData('category_id', e.target.value)} className="erp-input">
                                        <option value="">None</option>
                                        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </FormField>
                                <FormField label="Author">
                                    <select value={bookForm.data.author_id} onChange={(e) => bookForm.setData('author_id', e.target.value)} className="erp-input">
                                        <option value="">None</option>
                                        {authors.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                                    </select>
                                </FormField>
                                <FormField label="Publisher">
                                    <select value={bookForm.data.publisher_id} onChange={(e) => bookForm.setData('publisher_id', e.target.value)} className="erp-input">
                                        <option value="">None</option>
                                        {publishers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                                    </select>
                                </FormField>
                            </div>
                            <div className="flex justify-end gap-2">
                                <Button variant="secondary" onClick={() => setBookOpen(false)}>Cancel</Button>
                                <Button type="submit" loading={bookForm.processing}>Save Book</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {copiesBook && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-2xl rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Physical Copies — {copiesBook.title}</h3>
                            <button type="button" onClick={() => setCopiesBook(null)}><X className="h-4 w-4 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); copyForm.post(`/admin/library/books/${copiesBook.id}/copies`, { onSuccess: () => { copyForm.reset(); setCopiesBook(null); } }); }} className="grid sm:grid-cols-4 gap-2 items-end">
                            <FormField label="Accession # (opt)">
                                <input type="text" value={copyForm.data.accession_number} onChange={(e) => copyForm.setData('accession_number', e.target.value)} placeholder="Auto" className="erp-input" />
                            </FormField>
                            <FormField label="Shelf">
                                <input type="text" value={copyForm.data.shelf_location} onChange={(e) => copyForm.setData('shelf_location', e.target.value)} className="erp-input" />
                            </FormField>
                            <FormField label="Condition">
                                <select value={copyForm.data.condition} onChange={(e) => copyForm.setData('condition', e.target.value)} className="erp-input">
                                    <option value="new">New</option>
                                    <option value="good">Good</option>
                                    <option value="damaged">Damaged</option>
                                </select>
                            </FormField>
                            <Button type="submit" loading={copyForm.processing}>Add Copy</Button>
                        </form>
                        <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                            {copiesBook.copies?.map((cp) => (
                                <div key={cp.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <span className="font-mono font-bold text-slate-900 dark:text-white">{cp.accession_number}</span>
                                        <span className="ml-2 text-slate-500">Barcode: {cp.barcode} · QR: {cp.qr_code}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <StatusBadge status={cp.availability_status} />
                                        <button type="button" onClick={() => router.delete(`/admin/library/copies/${cp.id}`)} className="text-rose-600 p-1"><Trash2 className="h-3.5 w-3.5" /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {metaOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-xl rounded-[24px] bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">Categories, Authors &amp; Publishers</h3>
                            <button type="button" onClick={() => setMetaOpen(false)}><X className="h-4 w-4 text-slate-400" /></button>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); catForm.post('/admin/library/categories', { onSuccess: () => catForm.reset() }); }} className="grid grid-cols-3 gap-2">
                            <input type="text" placeholder="Category Name" value={catForm.data.name} onChange={(e) => catForm.setData('name', e.target.value)} className="erp-input" />
                            <input type="text" placeholder="Code" value={catForm.data.code} onChange={(e) => catForm.setData('code', e.target.value)} className="erp-input" />
                            <Button type="submit">Add Category</Button>
                        </form>
                        <form onSubmit={(e) => { e.preventDefault(); authorForm.post('/admin/library/authors', { onSuccess: () => authorForm.reset() }); }} className="grid grid-cols-3 gap-2">
                            <input type="text" placeholder="Author Name" value={authorForm.data.name} onChange={(e) => authorForm.setData('name', e.target.value)} className="erp-input" />
                            <input type="text" placeholder="Country" value={authorForm.data.country} onChange={(e) => authorForm.setData('country', e.target.value)} className="erp-input" />
                            <Button type="submit">Add Author</Button>
                        </form>
                        <form onSubmit={(e) => { e.preventDefault(); pubForm.post('/admin/library/publishers', { onSuccess: () => pubForm.reset() }); }} className="grid grid-cols-3 gap-2">
                            <input type="text" placeholder="Publisher Name" value={pubForm.data.name} onChange={(e) => pubForm.setData('name', e.target.value)} className="erp-input" />
                            <input type="text" placeholder="Phone" value={pubForm.data.phone} onChange={(e) => pubForm.setData('phone', e.target.value)} className="erp-input" />
                            <Button type="submit">Add Publisher</Button>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
