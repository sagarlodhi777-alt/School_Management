import { Clock } from 'lucide-react';
import ParentLayout from '../../Layouts/ParentLayout';
import ChildSwitcher from '../../Components/Parent/ChildSwitcher';
import TimetableGrid from '../../Components/Timetable/TimetableGrid';
import Card from '../../Components/UI/Card';
import EmptyState from '../../Components/UI/EmptyState';

export default function ParentTimetable({ children = [], activeChild, enrollment, entries = [], periods = [], days = [] }) {
    return (
        <ParentLayout
            title="Class Timetable"
            subtitle={enrollment ? `${enrollment.school_class?.name} (${enrollment.section?.name}) · ${enrollment.academic_year?.name}` : 'Weekly class schedule'}
        >
            <ChildSwitcher childrenList={children} activeChild={activeChild} baseUrl="/parent/timetable" />

            {!enrollment ? (
                <Card>
                    <EmptyState
                        icon={Clock}
                        accent="gold"
                        title="No active enrollment"
                        description="Timetable will appear once the student is enrolled in a class."
                    />
                </Card>
            ) : (
                <TimetableGrid days={days} periods={periods} entries={entries} mode="student" />
            )}
        </ParentLayout>
    );
}
