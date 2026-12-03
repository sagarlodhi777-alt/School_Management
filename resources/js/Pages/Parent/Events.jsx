import { CalendarDays } from 'lucide-react';
import ParentLayout from '../../Layouts/ParentLayout';
import Card from '../../Components/UI/Card';
import EmptyState from '../../Components/UI/EmptyState';
import Pagination from '../../Components/UI/Pagination';

export default function ParentEvents({ events }) {
    return (
        <ParentLayout
            title="School Events & Announcements"
            subtitle="Holidays, parent meetings, examination schedules, and school notices"
        >
            <Card>
                {events.data.length === 0 ? (
                    <EmptyState
                        icon={CalendarDays}
                        accent="gold"
                        title="No events or announcements"
                        description="School events, holidays, and notices will appear here."
                    />
                ) : (
                    <div className="divide-y divide-stone-100 dark:divide-slate-800">
                        {events.data.map((ev) => (
                            <div key={ev.id} className="p-5 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                                <span className="rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-amber-800 dark:text-amber-300">
                                    {ev.category}
                                </span>
                                <h3 className="mt-2 font-bold text-slate-900 dark:text-white">{ev.title}</h3>
                                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line">{ev.message}</p>
                            </div>
                        ))}
                    </div>
                )}
                <Pagination links={events.links} meta={events} />
            </Card>
        </ParentLayout>
    );
}
