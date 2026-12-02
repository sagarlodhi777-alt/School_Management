const STYLES = {
    active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    published: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    reviewed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    submitted: 'bg-blue-50 text-blue-700 border-blue-200',
    scheduled: 'bg-blue-50 text-blue-700 border-blue-200',
    ongoing: 'bg-amber-50 text-amber-700 border-amber-200',
    completed: 'bg-purple-50 text-purple-700 border-purple-200',
    draft: 'bg-slate-100 text-slate-600 border-slate-200',
    closed: 'bg-slate-100 text-slate-600 border-slate-200',
    present: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    enrolled: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    late: 'bg-amber-50 text-amber-700 border-amber-200',
    partial: 'bg-amber-50 text-amber-700 border-amber-200',
    absent: 'bg-rose-50 text-rose-700 border-rose-200',
    pending: 'bg-rose-50 text-rose-700 border-rose-200',
    leave: 'bg-blue-50 text-blue-700 border-blue-200',
    promoted: 'bg-blue-50 text-blue-700 border-blue-200',
    transferred: 'bg-amber-50 text-amber-700 border-amber-200',
    graduated: 'bg-purple-50 text-purple-700 border-purple-200',
    inactive: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function StatusBadge({ status }) {
    const normalized = (status || 'inactive').toLowerCase();
    const style = STYLES[normalized] || STYLES.inactive;

    return (
        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${style}`}>
            {normalized}
        </span>
    );
}
