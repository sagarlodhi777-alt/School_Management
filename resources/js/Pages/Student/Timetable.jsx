import StudentLayout from '../../Layouts/StudentLayout';
import TimetableGrid from '../../Components/Timetable/TimetableGrid';

export default function StudentTimetable({ entries, periods, days, enrollment }) {
    return (
        <StudentLayout
            title="My Class Timetable"
            subtitle={
                enrollment
                    ? `${enrollment.school_class?.name} - Section ${enrollment.section?.name} (${enrollment.academic_year?.name})`
                    : 'Not enrolled in a class yet'
            }
        >
            {enrollment ? (
                <TimetableGrid days={days} periods={periods} entries={entries} mode="class" />
            ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                    You are not currently enrolled in any class/section.
                </div>
            )}
        </StudentLayout>
    );
}

