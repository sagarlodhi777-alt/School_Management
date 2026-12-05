import { Children, cloneElement, isValidElement } from 'react';
import Pagination from './Pagination';

export default function DataTable({
    columns = [],
    children,
    emptyState,
    isEmpty = false,
    paginationLinks,
    paginationMeta,
    showSerial = true,
    className = '',
}) {
    const hasSerialCol = columns.some((c) => {
        const key = String(c.key || '').toLowerCase();
        const label = String(c.label || '').toLowerCase();
        return key === 'sno' || key === 's_no' || label === 's no.' || label === 's.no.';
    });

    const addSerial = showSerial && !hasSerialCol;
    const displayColumns = addSerial
        ? [{ key: 'sno', label: 'S No.', className: 'w-14' }, ...columns]
        : columns;

    const startIndex = Number(paginationMeta?.from) > 0 ? Number(paginationMeta.from) : 1;

    let rowCounter = 0;
    const rows = addSerial
        ? Children.toArray(children).map((child) => {
              if (!isValidElement(child) || child.type !== 'tr') {
                  return child;
              }

              const rowCells = Children.toArray(child.props.children);
              const hasFullSpan =
                  rowCells.length === 1 &&
                  isValidElement(rowCells[0]) &&
                  Number(rowCells[0].props?.colSpan) > 1;

              if (hasFullSpan) {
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
        : children;

    return (
        <div
            className={`rounded-[20px] border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03),0_8px_24px_-6px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900 overflow-hidden ${className}`}
        >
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
                        ) : (
                            rows
                        )}
                    </tbody>
                </table>
            </div>
            {paginationLinks && <Pagination links={paginationLinks} meta={paginationMeta} />}
        </div>
    );
}
