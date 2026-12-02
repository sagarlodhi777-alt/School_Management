import { Link } from '@inertiajs/react';

export default function Pagination({ links, meta }) {
    if (!links || links.length <= 3) {
        return null;
    }

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200 px-5 py-3.5 bg-slate-50/50">
            <p className="text-xs text-slate-500">
                Showing <span className="font-semibold text-slate-700">{meta?.from ?? 0}</span> to{' '}
                <span className="font-semibold text-slate-700">{meta?.to ?? 0}</span> of{' '}
                <span className="font-semibold text-slate-700">{meta?.total ?? 0}</span> results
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
                                    ? 'bg-[#0b1736] text-white'
                                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ) : (
                        <span
                            key={idx}
                            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400"
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ),
                )}
            </div>
        </div>
    );
}

