import Pagination from './Pagination';

export default function DataTable({
    columns = [],
    children,
    emptyState,
    isEmpty = false,
    paginationLinks,
    paginationMeta,
    className = '',
}) {
    return (
        <div
            className={`rounded-[20px] border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03),0_8px_24px_-6px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900 overflow-hidden ${className}`}
        >
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50/90 dark:bg-slate-800/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
                        <tr>
                            {columns.map((col, idx) => (
                                <th
                                    key={col.key || idx}
                                    className={`px-5 py-3.5 whitespace-nowrap ${col.className || ''}`}
                                >
                                    {col.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {isEmpty ? (
                            <tr>
                                <td colSpan={columns.length || 1} className="p-6">
                                    {emptyState}
                                </td>
                            </tr>
                        ) : (
                            children
                        )}
                    </tbody>
                </table>
            </div>
            {paginationLinks && <Pagination links={paginationLinks} meta={paginationMeta} />}
        </div>
    );
}
