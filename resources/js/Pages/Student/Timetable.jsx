import { Calendar } from 'lucide-react';
import StudentLayout from '../../Layouts/StudentLayout';
import TimetableGrid from '../../Components/Timetable/TimetableGrid';
import StudentEmptyState from '../../Components/Student/StudentEmptyState';

export default function StudentTimetable({ entries, periods, days, enrollment }) {
    const headerBadge = enrollment?.academic_year?.name ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-1.5 text-xs font-semibold text-[#A67C00]">
            <Calendar className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span>{enrollment.academic_year.name}</span>
        </span>
    ) : null;

    return (
        <StudentLayout
            title="My Class Timetable"
            subtitle={
                enrollment
                    ? `${enrollment.school_class?.name} – Section ${enrollment.section?.name} (${enrollment.academic_year?.name})`
                    : 'Not enrolled in a class yet'
            }
            headerBadge={headerBadge}
        >
            {enrollment ? (
                <div className="rounded-[20px] border border-stone-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-4 shadow-[0_1px_3px_rgba(31,41,55,0.03),0_8px_24px_-6px_rgba(31,41,55,0.05)] animate-erp-fade-up">
                    <TimetableGrid days={days} periods={periods} entries={entries} mode="class" />
                </div>
            ) : (
                <StudentEmptyState
                    icon={Calendar}
                    title="You are not currently enrolled in any class/section."
                    description="Once you are enrolled in a class, your weekly periods and subject schedule will appear here."
                />
            )}
        </StudentLayout>
    );
}
