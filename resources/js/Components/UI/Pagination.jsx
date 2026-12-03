import { Link } from '@inertiajs/react';

export default function Pagination({ links, meta }) {
    if (!links || links.length <= 3) {
        return null;
    }

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200/80 dark:border-slate-800 px-5 py-3.5 bg-slate-50/50 dark:bg-slate-900/60">
            <p className="text-xs text-slate-500 dark:text-slate-400">
                Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{meta?.from ?? 0}</span> to{' '}
                <span className="font-semibold text-slate-700 dark:text-slate-200">{meta?.to ?? 0}</span> of{' '}
                <span className="font-semibold text-slate-700 dark:text-slate-200">{meta?.total ?? 0}</span> results
            </p>
            <div className="flex flex-wrap items-center gap-1">
                {links.map((link, idx) =>
                    link.url ? (
                        <Link
                            key={idx}
                            href={link.url}
                            preserveScroll
                            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                                link.active
                                    ? 'bg-[#2563EB] text-white shadow-xs'
                                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700'
                            }`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ) : (
                        <span
                            key={idx}
                            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 dark:text-slate-600"
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ),
                )}
            </div>
        </div>
    );
}
