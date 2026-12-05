import { Coffee, Trash2 } from 'lucide-react';

export default function TimetableGrid({
    days,
    periods,
    entries,
    mode = 'class',
    editable = false,
    onSelectSlot,
    onDeleteSlot,
}) {
    const findEntry = (day, periodId) =>
        entries.find((e) => e.day_of_week === day && Number(e.period_id) === Number(periodId));

    if (!periods.length) {
        return (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No periods configured yet. Please add periods &amp; breaks first.
            </div>
        );
    }

    return (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                        <tr>
                            <th className="px-4 py-3 font-semibold w-14 border-r border-slate-200 dark:border-slate-800">S No.</th>
                            <th className="px-4 py-3 font-semibold w-40 border-r border-slate-200 dark:border-slate-800">Period / Time</th>
                            {days.map((day) => (
                                <th key={day} className="px-4 py-3 font-semibold capitalize min-w-[140px] border-r border-slate-100 dark:border-slate-800 last:border-r-0">
                                    {day}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {periods.map((period, idx) => (
                            <tr key={period.id} className={period.is_break ? 'bg-amber-50/40 dark:bg-amber-500/10' : 'hover:bg-slate-50/40 dark:hover:bg-slate-800/30'}>
                                <td className="px-4 py-3 border-r border-slate-200 dark:border-slate-800 align-top font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                                    {idx + 1}
                                </td>
                                <td className="px-4 py-3 border-r border-slate-200 dark:border-slate-800 align-top">
                                    <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                                        {period.is_break && <Coffee className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />}
                                        <span>{period.name}</span>
                                    </div>
                                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                        {period.start_time.slice(0, 5)} – {period.end_time.slice(0, 5)}
                                    </div>
                                </td>

                                {period.is_break ? (
                                    <td colSpan={days.length} className="px-4 py-3 text-center font-semibold text-amber-700 dark:text-amber-300 tracking-wide">
                                        Break / Recess
                                    </td>
                                ) : (
                                    days.map((day) => {
                                        const slot = findEntry(day, period.id);

                                        return (
                                            <td key={day} className="px-3 py-2.5 border-r border-slate-100 dark:border-slate-800 last:border-r-0 align-top">
                                                {slot ? (
                                                    <div className="group relative rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/70 p-2.5">
                                                        <p className="font-bold text-slate-900 dark:text-white">{slot.subject?.name || 'Subject'}</p>
                                                        {mode === 'teacher' ? (
                                                            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                                                                {slot.school_class?.name} - {slot.section?.name}
                                                            </p>
                                                        ) : (
                                                            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                                                                {slot.teacher?.name || 'Unassigned'}
                                                            </p>
                                                        )}
                                                        {slot.room_number && (
                                                            <p className="text-[10px] text-slate-400 mt-0.5">Room: {slot.room_number}</p>
                                                        )}

                                                        {editable && (
                                                            <div className="mt-2 flex items-center gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => onSelectSlot?.(day, period, slot)}
                                                                    className="text-[11px] font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                                                                >
                                                                    Edit
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => onDeleteSlot?.(slot)}
                                                                    className="text-rose-600 dark:text-rose-400 hover:text-rose-800 cursor-pointer"
                                                                    title="Remove"
                                                                >
                                                                    <Trash2 className="h-3 w-3" />
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : editable ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => onSelectSlot?.(day, period, null)}
                                                        className="w-full rounded-xl border border-dashed border-slate-200 dark:border-slate-700 py-3 text-[11px] font-medium text-slate-400 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
                                                    >
                                                        + Assign
                                                    </button>
                                                ) : (
                                                    <span className="text-slate-300 dark:text-slate-700">—</span>
                                                )}
                                            </td>
                                        );
                                    })
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
