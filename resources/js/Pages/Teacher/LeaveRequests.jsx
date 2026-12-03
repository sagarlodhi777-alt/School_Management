import TeacherLayout from '../../Layouts/TeacherLayout';
import LeaveRequestsReviewList from '../../Components/LeaveRequestsReviewList';

export default function TeacherLeaveRequests({ leaveRequests, filters }) {
    return (
        <TeacherLayout title="Student Leave Requests">
            <LeaveRequestsReviewList
                leaveRequests={leaveRequests}
                filters={filters}
                baseUrl="/teacher/leave-requests"
                attachmentBaseUrl="/teacher/leave-requests"
            />
        </TeacherLayout>
    );
}

