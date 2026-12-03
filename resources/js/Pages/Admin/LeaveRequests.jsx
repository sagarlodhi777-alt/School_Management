import AdminLayout from '../../Layouts/AdminLayout';
import LeaveRequestsReviewList from '../../Components/LeaveRequestsReviewList';

export default function AdminLeaveRequests({ leaveRequests, filters }) {
    return (
        <AdminLayout title="Student Leave Requests">
            <LeaveRequestsReviewList
                leaveRequests={leaveRequests}
                filters={filters}
                baseUrl="/admin/leave-requests"
                attachmentBaseUrl="/admin/leave-requests"
            />
        </AdminLayout>
    );
}

