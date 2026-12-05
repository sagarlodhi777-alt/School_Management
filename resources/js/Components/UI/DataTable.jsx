import { Children, cloneElement, isValidElement, useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Filter, RotateCcw, Search, X } from 'lucide-react';
import Pagination from './Pagination';

const MONTH_MAP = {
    jan: '01',
    feb: '02',
    mar: '03',
    apr: '04',
    may: '05',
    jun: '06',
    jul: '07',
    aug: '08',
    sep: '09',
    oct: '10',
    nov: '11',
    dec: '12',
};

function extractText(node) {
    if (node === null || node === undefined || typeof node === 'boolean') {
        return '';
    }
    if (typeof node === 'string' || typeof node === 'number') {
        return String(node);
    }
    if (Array.isArray(node)) {
        return node.map(extractText).filter(Boolean).join(' ');
    }
    if (isValidElement(node)) {
        const parts = [];
        if (node.props?.status) {
            parts.push(String(node.props.status));
        }
        if (node.props?.children !== undefined) {
            parts.push(extractText(node.props.children));
        }
        if (parts.length === 0 && node.props?.value !== undefined && node.props?.type !== 'hidden') {
            parts.push(String(node.props.value));
        }
        return parts.filter(Boolean).join(' ').trim();
    }
    return '';
}

function extractDates(text) {
    if (!text) return [];
    const dates = new Set();

    // YYYY-MM-DD
    const isoMatches = text.matchAll(/\b(\d{4})-(\d{2})-(\d{2})\b/g);
    for (const m of isoMatches) {
        dates.add(`${m[1]}-${m[2]}-${m[3]}`);
    }

    // DD/MM/YYYY or DD-MM-YYYY
    const dmyMatches = text.matchAll(/\b(\d{2})[/-](\d{2})[/-](\d{4})\b/g);
    for (const m of dmyMatches) {
        const day = Number(m[1]);
        const month = Number(m[2]);
        if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
            dates.add(`${m[3]}-${m[2]}-${m[1]}`);
        }
    }

    // DD MMM YYYY (e.g. 05 Dec 2026)
    const dMonYMatches = text.matchAll(
        /\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*,?\s+(\d{4})\b/gi,
    );
    for (const m of dMonYMatches) {
        const mon = MONTH_MAP[m[2].slice(0, 3).toLowerCase()];
        if (mon) {
            dates.add(`${m[3]}-${mon}-${String(m[1]).padStart(2, '0')}`);
        }
    }

    // MMM DD, YYYY (e.g. Dec 05, 2026)
    const monDYMatches = text.matchAll(
        /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{1,2}),?\s+(\d{4})\b/gi,
    );
    for (const m of monDYMatches) {
        const mon = MONTH_MAP[m[1].slice(0, 3).toLowerCase()];
        if (mon) {
            dates.add(`${m[3]}-${mon}-${String(m[2]).padStart(2, '0')}`);
        }
    }

    return Array.from(dates);
}

const FILTERABLE_COL_REGEX =
    /^(status|type|category|role|gender|method|mode|priority|result|grade|state|channel|department|class|section|subject)$/i;

export default function DataTable({
    columns = [],
    children,
    emptyState,
    isEmpty = false,
    paginationLinks,
    paginationMeta,
    showSerial = true,
    searchable = true,
    dateFilterable = true,
    filterable = true,
    showToolbar = true,
    paginate = true,
    defaultPageSize = 15,
    extraFilters = null,
    className = '',
}) {
    const [search, setSearch] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [selectFilters, setSelectFilters] = useState({});
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(defaultPageSize);

    const hasSerialCol = columns.some((c) => {
        const key = String(c.key || '').toLowerCase();
        const label = String(c.label || '').toLowerCase();
        return key === 'sno' || key === 's_no' || label === 's no.' || label === 's.no.';
    });

    const addSerial = showSerial && !hasSerialCol;
    const displayColumns = addSerial
        ? [{ key: 'sno', label: 'S No.', className: 'w-14' }, ...columns]
        : columns;

    const rawRows = useMemo(() => Children.toArray(children), [children]);

    const parsedRows = useMemo(() => {
        return rawRows.map((child) => {
            if (!isValidElement(child) || child.type !== 'tr') {
                return { node: child, isFullSpan: false, cellTexts: [], fullText: '', dates: [] };
            }
            const cells = Children.toArray(child.props.children);
            const isFullSpan =
                cells.length === 1 && isValidElement(cells[0]) && Number(cells[0].props?.colSpan) > 1;
            const cellTexts = cells.map((cell) => extractText(cell).replace(/\s+/g, ' ').trim());
            const fullText = cellTexts.join(' ').trim();
            const explicitDate = child.props?.['data-date'] ? String(child.props['data-date']) : '';
            const dates = extractDates(`${explicitDate} ${fullText}`);
            return { node: child, isFullSpan, cellTexts, fullText, dates };
        });
    }, [rawRows]);

    const dataRows = useMemo(
        () => parsedRows.filter((r) => isValidElement(r.node) && r.node.type === 'tr' && !r.isFullSpan),
        [parsedRows],
    );

    const autoFilterColumns = useMemo(() => {
        if (!filterable || dataRows.length === 0) return [];
        const offset = hasSerialCol ? 0 : 0; // cellTexts match original `columns` before sno is prepended
        const candidates = [];

        columns.forEach((col, colIdx) => {
            const key = String(col.key || '').trim();
            const label = String(col.label || '').trim();
            if (key === 'actions' || label.toLowerCase() === 'actions' || key === 'sno' || key === 's_no') {
                return;
            }
            const isCandidate =
                col.filterable === true ||
                FILTERABLE_COL_REGEX.test(key) ||
                FILTERABLE_COL_REGEX.test(label);

            if (!isCandidate) return;

            const idx = colIdx + offset;
            const values = new Set();
            dataRows.forEach((r) => {
                const val = (r.cellTexts[idx] || '').trim();
                if (val && val !== '—' && val !== '-' && val.length <= 40) {
                    values.add(val);
                }
            });

            if (values.size >= 2 && values.size <= 25) {
                candidates.push({
                    idx,
                    key: key || `col_${idx}`,
                    label: label || key,
                    options: Array.from(values).sort((a, b) => a.localeCompare(b)),
                });
            }
        });

        return candidates.slice(0, 2);
    }, [columns, dataRows, filterable, hasSerialCol]);

    const hasActiveFilters =
        search.trim() !== '' ||
        fromDate !== '' ||
        toDate !== '' ||
        Object.values(selectFilters).some((v) => v && v !== '');

    const filteredParsedRows = useMemo(() => {
        if (!hasActiveFilters) return parsedRows;

        const q = search.trim().toLowerCase();

        return parsedRows.filter((row) => {
            if (row.isFullSpan || !isValidElement(row.node) || row.node.type !== 'tr') {
                return false;
            }

            if (q && !row.fullText.toLowerCase().includes(q)) {
                return false;
            }

            if (fromDate || toDate) {
                if (row.dates.length === 0) return false;
                const matchesDate = row.dates.some(
                    (d) => (!fromDate || d >= fromDate) && (!toDate || d <= toDate),
                );
                if (!matchesDate) return false;
            }

            for (const col of autoFilterColumns) {
                const selected = selectFilters[col.key];
                if (selected) {
                    const cellVal = (row.cellTexts[col.idx] || '').trim();
                    if (cellVal.toLowerCase() !== selected.toLowerCase()) {
                        return false;
                    }
                }
            }

            return true;
        });
    }, [parsedRows, hasActiveFilters, search, fromDate, toDate, autoFilterColumns, selectFilters]);

    const shouldClientPaginate = !paginationLinks && paginate && pageSize !== 'all' && filteredParsedRows.length > pageSize;
    const totalPages = shouldClientPaginate ? Math.max(1, Math.ceil(filteredParsedRows.length / pageSize)) : 1;
    const safePage = Math.min(page, totalPages);

    const visibleParsedRows = useMemo(() => {
        if (!shouldClientPaginate) return filteredParsedRows;
        const start = (safePage - 1) * pageSize;
        return filteredParsedRows.slice(start, start + pageSize);
    }, [filteredParsedRows, shouldClientPaginate, safePage, pageSize]);

    const startIndex = paginationLinks
        ? Number(paginationMeta?.from) > 0
            ? Number(paginationMeta.from)
            : 1
        : (safePage - 1) * (pageSize === 'all' ? filteredParsedRows.length : pageSize) + 1;

    let rowCounter = 0;
    const rows = addSerial
        ? visibleParsedRows.map(({ node: child, isFullSpan }) => {
              if (!isValidElement(child) || child.type !== 'tr') {
                  return child;
              }

              const rowCells = Children.toArray(child.props.children);
              if (isFullSpan) {
                  const spanCell = cloneElement(rowCells[0], {
                      colSpan: Number(rowCells[0].props.colSpan) + 1,
                  });
                  return cloneElement(child, {}, [spanCell]);
              }

              const currentNo = startIndex + rowCounter;
              rowCounter += 1;

              const snoCell = (
                  <td
                      key="__sno__"
                      className="px-5 py-3.5 text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap"
                  >
                      {currentNo}
                  </td>
              );

              return cloneElement(child, {}, [snoCell, ...rowCells]);
          })
        : visibleParsedRows.map((r) => r.node);

    const resetFilters = () => {
        setSearch('');
        setFromDate('');
        setToDate('');
        setSelectFilters({});
        setPage(1);
    };

    const showFilterBar = showToolbar && (searchable || dateFilterable || autoFilterColumns.length > 0 || extraFilters);

    const isFilteredEmpty = !isEmpty && dataRows.length > 0 && filteredParsedRows.length === 0;

    return (
        <div
            className={`rounded-[20px] border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03),0_8px_24px_-6px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900 overflow-hidden ${className}`}
        >
            {showFilterBar && (
                <div className="print:hidden border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
                        {searchable && (
                            <div className="relative flex-1 min-w-[180px] max-w-xs">
                                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setPage(1);
                                    }}
                                    placeholder="Search table..."
                                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-8 pr-7 py-1.5 text-xs text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                                />
                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearch('');
                                            setPage(1);
                                        }}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                                        title="Clear search"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </div>
                        )}

                        {dateFilterable && (
                            <div className="flex flex-wrap items-center gap-1.5">
                                <div className="relative flex items-center">
                                    <Calendar className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
                                    <input
                                        type="date"
                                        value={fromDate}
                                        onChange={(e) => {
                                            setFromDate(e.target.value);
                                            setPage(1);
                                        }}
                                        title="From Date"
                                        aria-label="From Date"
                                        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-8 pr-2 py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                                    />
                                </div>
                                <span className="text-[11px] font-medium text-slate-400">to</span>
                                <input
                                    type="date"
                                    value={toDate}
                                    onChange={(e) => {
                                        setToDate(e.target.value);
                                        setPage(1);
                                    }}
                                    title="To Date"
                                    aria-label="To Date"
                                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                                />
                            </div>
                        )}

                        {autoFilterColumns.map((col) => (
                            <div key={col.key} className="relative flex items-center">
                                <Filter className="pointer-events-none absolute left-2.5 h-3 w-3 text-slate-400" />
                                <select
                                    value={selectFilters[col.key] || ''}
                                    onChange={(e) => {
                                        setSelectFilters((prev) => ({
                                            ...prev,
                                            [col.key]: e.target.value,
                                        }));
                                        setPage(1);
                                    }}
                                    aria-label={`Filter by ${col.label}`}
                                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-7 pr-6 py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                                >
                                    <option value="">All {col.label}</option>
                                    {col.options.map((opt) => (
                                        <option key={opt} value={opt}>
                                            {opt}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        ))}

                        {extraFilters}

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="inline-flex items-center gap-1 rounded-xl border border-amber-300/80 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-950/30 px-2.5 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors"
                            >
                                <RotateCcw className="h-3 w-3" />
                                <span>Reset</span>
                            </button>
                        )}
                    </div>

                    {dataRows.length > 0 && (
                        <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            <span>
                                {hasActiveFilters
                                    ? `${filteredParsedRows.length} of ${dataRows.length} records`
                                    : `${dataRows.length} records`}
                            </span>
                            {!paginationLinks && paginate && dataRows.length > 10 && (
                                <select
                                    value={pageSize}
                                    onChange={(e) => {
                                        const val = e.target.value === 'all' ? 'all' : Number(e.target.value);
                                        setPageSize(val);
                                        setPage(1);
                                    }}
                                    aria-label="Rows per page"
                                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] text-slate-600 dark:text-slate-300 focus:outline-none"
                                >
                                    <option value={10}>10 / page</option>
                                    <option value={15}>15 / page</option>
                                    <option value={25}>25 / page</option>
                                    <option value={50}>50 / page</option>
                                    <option value="all">All</option>
                                </select>
                            )}
                        </div>
                    )}
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50/90 dark:bg-slate-800/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
                        <tr>
                            {displayColumns.map((col, idx) => (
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
                                <td colSpan={displayColumns.length || 1} className="p-6">
                                    {emptyState}
                                </td>
                            </tr>
                        ) : isFilteredEmpty ? (
                            <tr>
                                <td colSpan={displayColumns.length || 1} className="p-8 text-center">
                                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                                        No matching records found
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        Try adjusting your search, date range, or filter selection.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={resetFilters}
                                        className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 transition-colors"
                                    >
                                        <RotateCcw className="h-3.5 w-3.5" />
                                        Clear all filters
                                    </button>
                                </td>
                            </tr>
                        ) : (
                            rows
                        )}
                    </tbody>
                </table>
            </div>

            {paginationLinks ? (
                <Pagination links={paginationLinks} meta={paginationMeta} />
            ) : (
                shouldClientPaginate && (
                    <div className="print:hidden flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 dark:border-slate-800 px-5 py-3 text-xs text-slate-500 dark:text-slate-400">
                        <span>
                            Showing <strong className="text-slate-700 dark:text-slate-200">{(safePage - 1) * pageSize + 1}</strong> to{' '}
                            <strong className="text-slate-700 dark:text-slate-200">
                                {Math.min(safePage * pageSize, filteredParsedRows.length)}
                            </strong>{' '}
                            of <strong className="text-slate-700 dark:text-slate-200">{filteredParsedRows.length}</strong> entries
                        </span>
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                disabled={safePage <= 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                <ChevronLeft className="h-3.5 w-3.5" />
                                Prev
                            </button>
                            <span className="px-2 font-semibold text-slate-700 dark:text-slate-200">
                                Page {safePage} of {totalPages}
                            </span>
                            <button
                                type="button"
                                disabled={safePage >= totalPages}
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                Next
                                <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>
                )
            )}
        </div>
    );
}
