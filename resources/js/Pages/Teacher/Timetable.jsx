import TeacherLayout from '../../Layouts/TeacherLayout';
import TimetableGrid from '../../Components/Timetable/TimetableGrid';

export default function TeacherTimetable({ entries, periods, days, academicYear }) {
    return (
        <TeacherLayout
            title="My Timetable"
            subtitle={academicYear ? `Academic Year: ${academicYear.name}` : 'Weekly Teaching Schedule'}
        >
            <TimetableGrid days={days} periods={periods} entries={entries} mode="teacher" />
        </TeacherLayout>
    );
}

